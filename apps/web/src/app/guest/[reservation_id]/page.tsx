import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { BedDouble, Calendar, CreditCard, User, Clock, UtensilsCrossed, ReceiptText } from "lucide-react"

export default async function GuestDashboardPage(
  props: { 
    params: Promise<{ reservation_id: string }>,
    searchParams?: Promise<{ [key: string]: string | string[] | undefined }>
  }
) {
  const params = await props.params
  const searchParams = await props.searchParams
  const reservationId = params.reservation_id
  const email = searchParams?.email as string

  if (!reservationId || !email) {
    redirect('/guest?error=Missing credentials')
  }

  const supabase = await createClient()

  // Use the RPC to securely fetch details bypassing RLS using email as auth
  const { data, error } = await supabase.rpc('get_public_reservation_details', {
    p_reservation_id: reservationId,
    p_email: email
  })

  if (error || !data) {
    redirect('/guest?error=Invalid Reservation ID or Email')
  }

  const { reservation, guest, property, folio, charges } = data

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(amount)
  }

  // Calculate totals
  const totalCharges = charges.reduce((sum: number, charge: any) => sum + Number(charge.amount), 0)
  const roomTotal = Number(reservation.total_amount)
  const grandTotal = roomTotal + totalCharges

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Welcome back, {guest.first_name}</h1>
          <p className="text-zinc-400">Manage your stay at {property.name}</p>
        </div>
        <div className="hidden sm:block">
          <div className="inline-flex items-center rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-sm text-indigo-400 font-medium">
            Status: <span className="uppercase ml-1 font-bold">{reservation.status}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Quick Actions & Details */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Quick Actions */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <button className="bg-zinc-900 border border-zinc-800 hover:border-indigo-500/50 rounded-2xl p-6 flex flex-col items-center justify-center text-center transition-colors group">
              <Clock className="h-8 w-8 text-zinc-500 group-hover:text-indigo-400 mb-3" />
              <span className="text-sm font-semibold text-white">Online Check-in</span>
            </button>
            <button className="bg-zinc-900 border border-zinc-800 hover:border-indigo-500/50 rounded-2xl p-6 flex flex-col items-center justify-center text-center transition-colors group">
              <UtensilsCrossed className="h-8 w-8 text-zinc-500 group-hover:text-indigo-400 mb-3" />
              <span className="text-sm font-semibold text-white">Room Service</span>
            </button>
            <button className="bg-zinc-900 border border-zinc-800 hover:border-indigo-500/50 rounded-2xl p-6 flex flex-col items-center justify-center text-center transition-colors group">
              <BedDouble className="h-8 w-8 text-zinc-500 group-hover:text-indigo-400 mb-3" />
              <span className="text-sm font-semibold text-white">Housekeeping</span>
            </button>
            <button className="bg-zinc-900 border border-zinc-800 hover:border-indigo-500/50 rounded-2xl p-6 flex flex-col items-center justify-center text-center transition-colors group">
              <ReceiptText className="h-8 w-8 text-zinc-500 group-hover:text-indigo-400 mb-3" />
              <span className="text-sm font-semibold text-white">View Invoice</span>
            </button>
          </div>

          {/* Reservation Details */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8">
            <h2 className="text-xl font-semibold text-white mb-6">Reservation Details</h2>
            <div className="grid grid-cols-2 gap-8">
              <div>
                <p className="text-sm text-zinc-500 mb-1">Check-in Date</p>
                <p className="text-lg font-medium text-white flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-indigo-400" /> {new Date(reservation.check_in_date).toDateString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-zinc-500 mb-1">Check-out Date</p>
                <p className="text-lg font-medium text-white flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-indigo-400" /> {new Date(reservation.check_out_date).toDateString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-zinc-500 mb-1">Room Assignment</p>
                <p className="text-lg font-medium text-white flex items-center gap-2">
                  <BedDouble className="h-5 w-5 text-indigo-400" /> {reservation.room_id ? 'Assigned at check-in' : 'Pending Assignment'}
                </p>
              </div>
              <div>
                <p className="text-sm text-zinc-500 mb-1">Primary Guest</p>
                <p className="text-lg font-medium text-white flex items-center gap-2">
                  <User className="h-5 w-5 text-indigo-400" /> {guest.first_name} {guest.last_name}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Folio (Bill) */}
        <div className="lg:col-span-1">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sticky top-24">
            <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
              <ReceiptText className="h-5 w-5 text-indigo-400" /> Live Folio (Bill)
            </h2>

            <div className="space-y-4 mb-6 pb-6 border-b border-zinc-800">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-white">Room Charges</p>
                  <p className="text-xs text-zinc-500">Base rate + Taxes</p>
                </div>
                <span className="text-white font-medium">{formatCurrency(roomTotal)}</span>
              </div>

              {charges.length > 0 && (
                <div className="mt-4 pt-4 border-t border-zinc-800 border-dashed space-y-3">
                  <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Incidental Charges</p>
                  {charges.map((charge: any) => (
                    <div key={charge.id} className="flex justify-between items-start">
                      <div>
                        <p className="text-sm font-medium text-zinc-300">{charge.description}</p>
                        <p className="text-xs text-zinc-500 uppercase">{charge.charge_type}</p>
                      </div>
                      <span className="text-zinc-300 font-medium">{formatCurrency(Number(charge.amount))}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-2">
              <div className="flex justify-between items-center mb-6">
                <span className="font-semibold text-white">Total Balance</span>
                <span className="text-2xl font-bold text-indigo-400">{formatCurrency(grandTotal)}</span>
              </div>
              
              {folio.status === 'open' ? (
                <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-12 rounded-xl">
                  Pay Balance
                </Button>
              ) : (
                <div className="w-full bg-green-500/10 text-green-500 font-bold h-12 rounded-xl flex items-center justify-center">
                  Paid in Full
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
