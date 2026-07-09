import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { BedDouble, Calendar, CreditCard, User, Wallet } from "lucide-react"
import { submitBooking } from '../actions'

export default async function BookingCheckoutPage(props: { searchParams?: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const searchParams = await props.searchParams
  const roomTypeId = searchParams?.room_type_id as string
  const tenantId = searchParams?.tenant_id as string
  const propertyId = searchParams?.property_id as string

  if (!roomTypeId || !tenantId || !propertyId) {
    redirect('/booking')
  }

  const supabase = await createClient()

  // Fetch room type details
  const { data: roomType } = await supabase
    .from('room_types')
    .select('*')
    .eq('id', roomTypeId)
    .single()

  if (!roomType) {
    redirect('/booking')
  }

  // Calculate dates (Demo: Tomorrow to Day After)
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const dayAfter = new Date()
  dayAfter.setDate(dayAfter.getDate() + 2)

  const checkInStr = tomorrow.toISOString().split('T')[0]
  const checkOutStr = dayAfter.toISOString().split('T')[0]

  // Demo Pricing calculation
  const nights = 1
  const subtotal = Number(roomType.base_price) * nights
  const taxes = subtotal * 0.10 // 10% tax
  const totalAmount = subtotal + taxes

  // Format currency based on "local country currency"
  // Using NGN as example for local currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(amount)
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-bold text-white mb-8">Complete Your Booking</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        
        {/* Checkout Form */}
        <div className="lg:col-span-2 space-y-8">
          <form action={submitBooking} className="space-y-8">
            <input type="hidden" name="tenant_id" value={tenantId} />
            <input type="hidden" name="property_id" value={propertyId} />
            <input type="hidden" name="room_type_id" value={roomTypeId} />
            <input type="hidden" name="check_in_date" value={checkInStr} />
            <input type="hidden" name="check_out_date" value={checkOutStr} />
            <input type="hidden" name="total_amount" value={totalAmount} />

            {/* Guest Details */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
              <h2 className="text-xl font-semibold text-white flex items-center gap-2 mb-6">
                <User className="h-5 w-5 text-indigo-400" />
                Guest Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-400">First Name</label>
                  <Input name="first_name" required className="bg-zinc-950 border-zinc-800 text-white" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-400">Last Name</label>
                  <Input name="last_name" required className="bg-zinc-950 border-zinc-800 text-white" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-400">Email Address</label>
                  <Input name="email" type="email" required className="bg-zinc-950 border-zinc-800 text-white" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-400">Phone Number</label>
                  <Input name="phone" type="tel" required className="bg-zinc-950 border-zinc-800 text-white" />
                </div>
              </div>
            </div>

            {/* Payment Method Selection */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
              <h2 className="text-xl font-semibold text-white flex items-center gap-2 mb-6">
                <Wallet className="h-5 w-5 text-indigo-400" />
                Payment Method
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="relative flex cursor-pointer rounded-xl border border-zinc-800 hover:border-indigo-500 bg-zinc-950 p-4 shadow-sm focus:outline-none transition-colors group has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-500/10">
                  <input type="radio" name="payment_method" value="hotel" className="sr-only peer" defaultChecked />
                  <span className="flex flex-1">
                    <span className="flex flex-col">
                      <span className="block text-sm font-medium text-white">Pay at Hotel</span>
                      <span className="mt-1 flex items-center text-sm text-zinc-400">Secure your room now, pay upon arrival.</span>
                    </span>
                  </span>
                  <CheckCircleIcon className="h-5 w-5 text-indigo-500 opacity-0 peer-checked:opacity-100 transition-opacity" />
                </label>

                <label className="relative flex cursor-pointer rounded-xl border border-zinc-800 hover:border-indigo-500 bg-zinc-950 p-4 shadow-sm focus:outline-none transition-colors group has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-500/10">
                  <input type="radio" name="payment_method" value="paystack" className="sr-only peer" />
                  <span className="flex flex-1">
                    <span className="flex flex-col">
                      <span className="block text-sm font-medium text-white flex items-center gap-2">
                        <CreditCard className="h-4 w-4" /> Pay Online (Paystack)
                      </span>
                      <span className="mt-1 flex items-center text-sm text-zinc-400">Securely pay with Paystack.</span>
                    </span>
                  </span>
                  <CheckCircleIcon className="h-5 w-5 text-indigo-500 opacity-0 peer-checked:opacity-100 transition-opacity" />
                </label>

                <label className="relative flex cursor-pointer rounded-xl border border-zinc-800 hover:border-indigo-500 bg-zinc-950 p-4 shadow-sm focus:outline-none transition-colors group has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-500/10">
                  <input type="radio" name="payment_method" value="flutterwave" className="sr-only peer" />
                  <span className="flex flex-1">
                    <span className="flex flex-col">
                      <span className="block text-sm font-medium text-white flex items-center gap-2">
                        <CreditCard className="h-4 w-4" /> Pay Online (Flutterwave)
                      </span>
                      <span className="mt-1 flex items-center text-sm text-zinc-400">Securely pay with Flutterwave.</span>
                    </span>
                  </span>
                  <CheckCircleIcon className="h-5 w-5 text-indigo-500 opacity-0 peer-checked:opacity-100 transition-opacity" />
                </label>
              </div>
            </div>

            <Button type="submit" className="w-full h-14 text-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl">
              Confirm Booking
            </Button>
            <p className="text-center text-sm text-zinc-500 mt-4">
              Returning Guest? Your loyalty tier discounts will be automatically applied to your final bill!
            </p>
          </form>
        </div>

        {/* Booking Summary Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sticky top-24">
            <h2 className="text-lg font-semibold text-white mb-6">Booking Summary</h2>
            
            <div className="flex gap-4 mb-6 pb-6 border-b border-zinc-800">
              <div className="h-20 w-24 bg-zinc-800 rounded-lg flex items-center justify-center flex-shrink-0">
                <BedDouble className="h-8 w-8 text-zinc-600" />
              </div>
              <div>
                <h3 className="font-medium text-white">{roomType.name}</h3>
                <p className="text-sm text-zinc-400 line-clamp-2 mt-1">{roomType.description}</p>
              </div>
            </div>

            <div className="space-y-4 mb-6 pb-6 border-b border-zinc-800">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-zinc-400">
                  <Calendar className="h-4 w-4" /> Check-in
                </div>
                <span className="text-white font-medium">{checkInStr}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-zinc-400">
                  <Calendar className="h-4 w-4" /> Check-out
                </div>
                <span className="text-white font-medium">{checkOutStr}</span>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-zinc-400">{formatCurrency(roomType.base_price)} x {nights} nights</span>
                <span className="text-white">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-zinc-400">Taxes & Fees (10%)</span>
                <span className="text-white">{formatCurrency(taxes)}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-800">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-white">Total Due</span>
                <span className="text-2xl font-bold text-indigo-400">{formatCurrency(totalAmount)}</span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}

function CheckCircleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm-1.72 6.97a.75.75 0 10-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 101.06 1.06L12 13.06l1.72 1.72a.75.75 0 101.06-1.06L13.06 12l1.72-1.72a.75.75 0 10-1.06-1.06L12 10.94l-1.72-1.72z" clipRule="evenodd" />
    </svg>
  )
}
