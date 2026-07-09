'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { Resend } from 'resend'
import { BookingConfirmationEmail } from '@/emails/booking-confirmation'

const resend = new Resend(process.env.RESEND_API_KEY || 're_dummy')

export async function addReservation(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get current user's tenant ID
  const { data: userData } = await supabase
    .from('users')
    .select('tenant_id')
    .eq('id', user.id)
    .single()

  if (!userData?.tenant_id) {
    redirect('/dashboard/reservations?error=Tenant not found')
  }

  const guestId = formData.get('guest_id') as string
  const propertyId = formData.get('property_id') as string
  const roomId = formData.get('room_id') as string
  const checkInDate = formData.get('check_in_date') as string
  const checkOutDate = formData.get('check_out_date') as string
  const totalAmountStr = formData.get('total_amount') as string

  if (!guestId || !propertyId || !roomId || !checkInDate || !checkOutDate) {
    redirect('/dashboard/reservations?error=All fields are required')
  }

  const totalAmount = parseFloat(totalAmountStr || '0')

  // Insert reservation
  const { data: reservation, error: reservationError } = await supabase
    .from('reservations')
    .insert({
      tenant_id: userData.tenant_id,
      property_id: propertyId,
      guest_id: guestId,
      room_id: roomId,
      check_in_date: checkInDate,
      check_out_date: checkOutDate,
      total_amount: totalAmount,
      status: 'confirmed'
    })
    .select('id')
    .single()

  if (reservationError) {
    console.error('Error adding reservation:', reservationError)
    redirect(`/dashboard/reservations?error=${encodeURIComponent(reservationError.message || 'Could not add reservation')}`)
  }

  // Auto-generate Folio
  if (reservation?.id) {
    const { error: folioError } = await supabase
      .from('folios')
      .insert({
        reservation_id: reservation.id,
        status: 'open'
      })
    
    if (folioError) {
      console.error('Error auto-generating folio:', folioError)
      // Even if folio fails, we created the reservation.
      redirect(`/dashboard/reservations?error=${encodeURIComponent('Reservation created but failed to generate folio: ' + folioError.message)}`)
    }

    // Audit Log
    await supabase.from('audit_logs').insert({
      user_id: user.id,
      action: 'CREATE_RESERVATION',
      entity_type: 'reservations',
      entity_id: reservation.id,
      details: { guest_id: guestId, room_id: roomId, check_in_date: checkInDate }
    })

    // Phase 9: Send Automated Confirmation Email
    try {
      // We need guest email and first name. Let's fetch it first.
      const { data: guestData } = await supabase
        .from('guests')
        .select('email, first_name')
        .eq('id', guestId)
        .single()

      if (process.env.RESEND_API_KEY && guestData?.email) {
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
        await resend.emails.send({
          from: 'onboarding@resend.dev',
          to: guestData.email,
          subject: `Your Booking is Confirmed! (ID: ${reservation.id})`,
          react: BookingConfirmationEmail({
            guestName: guestData.first_name,
            checkInDate: checkInDate,
            checkOutDate: checkOutDate,
            totalAmount: totalAmount,
            reservationId: reservation.id,
            portalUrl: `${appUrl}/guest?email=${encodeURIComponent(guestData.email)}`
          })
        });
      }
    } catch (emailError) {
      console.error("Failed to send confirmation email:", emailError)
    }
  }

  revalidatePath('/dashboard/reservations')
  revalidatePath('/dashboard/billing')
  redirect('/dashboard/reservations?message=Reservation created and Billing Folio opened automatically')
}

export async function updateReservationStatus(reservationId: string, status: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  // Fetch reservation details to get the room_id
  const { data: reservation } = await supabase
    .from('reservations')
    .select('room_id, guest_id, total_amount, tenant_id')
    .eq('id', reservationId)
    .single()

  const { error } = await supabase
    .from('reservations')
    .update({ status })
    .eq('id', reservationId)

  if (error) {
    throw new Error(error.message)
  }

  // Phase 7: Advanced Housekeeping
  // Automatically mark the room as 'dirty' upon checkout
  if (status === 'checked_out' && reservation?.room_id) {
    await supabase
      .from('rooms')
      .update({ status: 'dirty' })
      .eq('id', reservation.room_id)

    // Log the automatic housekeeping task
    await supabase.from('housekeeping_logs').insert({
      room_id: reservation.room_id,
      assigned_to: null, // Shared pool
      status: 'pending',
      notes: 'Auto-generated on guest check-out.'
    })
    
    // Audit Log for Room
    await supabase.from('audit_logs').insert({
      user_id: user.id,
      action: 'UPDATE_ROOM_STATUS',
      entity_type: 'rooms',
      entity_id: reservation.room_id,
      details: { new_status: 'dirty', reason: 'guest_checkout' }
    })

    // Phase 12: Award Loyalty Points
    if (reservation.guest_id && reservation.total_amount && reservation.tenant_id) {
      const pointsEarned = Math.floor(Number(reservation.total_amount) / 10)
      
      if (pointsEarned > 0) {
        // Log transaction
        await supabase.from('loyalty_transactions').insert({
          tenant_id: reservation.tenant_id,
          guest_id: reservation.guest_id,
          points: pointsEarned,
          transaction_type: 'earned',
          description: `Stay completed. Reservation ID: ${reservationId}`
        })
        
        // Update guest balance
        const { data: guestData } = await supabase
          .from('guests')
          .select('loyalty_points')
          .eq('id', reservation.guest_id)
          .single()
          
        if (guestData) {
          await supabase
            .from('guests')
            .update({ loyalty_points: (guestData.loyalty_points || 0) + pointsEarned })
            .eq('id', reservation.guest_id)
        }
      }
    }
  }

  // Audit Log
  await supabase.from('audit_logs').insert({
    user_id: user.id,
    action: 'UPDATE_RESERVATION_STATUS',
    entity_type: 'reservations',
    entity_id: reservationId,
    details: { new_status: status }
  })

  revalidatePath('/dashboard/reservations')
}
