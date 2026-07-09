'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { Resend } from 'resend'
import { BookingConfirmationEmail } from '@/emails/booking-confirmation'

const resend = new Resend(process.env.RESEND_API_KEY || 're_dummy')

export async function submitBooking(formData: FormData) {
  const supabase = await createClient()

  const tenant_id = formData.get('tenant_id') as string
  const property_id = formData.get('property_id') as string
  const room_type_id = formData.get('room_type_id') as string
  const check_in_date = formData.get('check_in_date') as string
  const check_out_date = formData.get('check_out_date') as string
  const total_amount = Number(formData.get('total_amount'))

  const first_name = formData.get('first_name') as string
  const last_name = formData.get('last_name') as string
  const email = formData.get('email') as string
  const phone = formData.get('phone') as string
  const payment_method = formData.get('payment_method') as string

  // We use our SECURITY DEFINER RPC function to bypass RLS for public bookings
  const { data: reservationId, error } = await supabase.rpc('create_public_booking', {
    p_tenant_id: tenant_id,
    p_property_id: property_id,
    p_room_type_id: room_type_id,
    p_check_in_date: check_in_date,
    p_check_out_date: check_out_date,
    p_total_amount: total_amount,
    p_first_name: first_name,
    p_last_name: last_name,
    p_email: email,
    p_phone: phone
  })

  if (error || !reservationId) {
    console.error("Booking RPC Error:", error)
    redirect(`/booking/checkout?room_type_id=${room_type_id}&tenant_id=${tenant_id}&property_id=${property_id}&error=Failed to process booking.`)
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const successUrl = `${appUrl}/booking/success?id=${reservationId}&email=${encodeURIComponent(email)}`

  // Phase 9: Send Automated Confirmation Email
  try {
    // Only send if API key exists
    if (process.env.RESEND_API_KEY) {
      await resend.emails.send({
        from: 'onboarding@resend.dev', // Default testing domain
        to: email, // If not verified on resend, this will only work for the verified email of the resend account
        subject: `Your Booking is Confirmed! (ID: ${reservationId})`,
        react: BookingConfirmationEmail({
          guestName: first_name,
          checkInDate: check_in_date,
          checkOutDate: check_out_date,
          totalAmount: total_amount,
          reservationId: reservationId,
          portalUrl: `${appUrl}/guest?email=${encodeURIComponent(email)}`
        })
      });
    }
  } catch (emailError) {
    console.error("Failed to send confirmation email:", emailError)
    // We don't block the checkout flow if email fails
  }

  // Branch based on payment method
  if (payment_method === 'paystack') {
    try {
      const response = await fetch('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: email,
          amount: Math.round(total_amount * 100), // Paystack uses kobo
          currency: 'NGN',
          callback_url: successUrl,
          metadata: {
            reservation_id: reservationId,
            tenant_id: tenant_id
          }
        })
      })

      const data = await response.json()
      if (data.status && data.data.authorization_url) {
        redirect(data.data.authorization_url)
      } else {
        console.error("Paystack Error:", data)
        redirect(`/booking/checkout?room_type_id=${room_type_id}&tenant_id=${tenant_id}&property_id=${property_id}&error=Payment initialization failed (Paystack).`)
      }
    } catch (err) {
      console.error("Paystack Catch Error:", err)
      redirect(`/booking/checkout?room_type_id=${room_type_id}&tenant_id=${tenant_id}&property_id=${property_id}&error=Payment gateway error.`)
    }
  }

  if (payment_method === 'flutterwave') {
    try {
      const response = await fetch('https://api.flutterwave.com/v3/payments', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          tx_ref: `h-res-${reservationId}-${Date.now()}`,
          amount: total_amount, // Flutterwave takes whole numbers (e.g. Naira not kobo) depending on currency
          currency: 'NGN',
          redirect_url: successUrl,
          customer: {
            email: email,
            phonenumber: phone,
            name: `${first_name} ${last_name}`
          },
          customizations: {
            title: 'Hotelia Booking',
            description: 'Room Reservation Payment'
          },
          meta: {
            reservation_id: reservationId,
            tenant_id: tenant_id
          }
        })
      })

      const data = await response.json()
      if (data.status === 'success' && data.data.link) {
        redirect(data.data.link)
      } else {
        console.error("Flutterwave Error:", data)
        redirect(`/booking/checkout?room_type_id=${room_type_id}&tenant_id=${tenant_id}&property_id=${property_id}&error=Payment initialization failed (Flutterwave).`)
      }
    } catch (err) {
      console.error("Flutterwave Catch Error:", err)
      redirect(`/booking/checkout?room_type_id=${room_type_id}&tenant_id=${tenant_id}&property_id=${property_id}&error=Payment gateway error.`)
    }
  }

  // Default fallback or "Pay at Hotel"
  redirect(successUrl)
}
