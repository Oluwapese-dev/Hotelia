import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'

export default async function ReservationsPage() {
  const supabase = await createClient()

  // In a real app we would ensure RLS is correctly scoping this
  const { data: reservations, error } = await supabase
    .from('reservations')
    .select(`
      id,
      check_in_date,
      check_out_date,
      status,
      total_amount,
      guests ( first_name, last_name ),
      rooms ( room_number )
    `)
    .order('check_in_date', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-white">Reservations</h1>
        <Link 
          href="/dashboard/reservations/new"
          className="rounded-md bg-white px-4 py-2 text-sm font-medium text-zinc-900 shadow hover:bg-zinc-200"
        >
          New Reservation
        </Link>
      </div>

      <div className="rounded-md border border-zinc-800 bg-zinc-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-zinc-300">
            <thead className="border-b border-zinc-800 bg-zinc-900/50 text-xs uppercase">
              <tr>
                <th scope="col" className="px-6 py-4 font-medium text-zinc-400">Guest</th>
                <th scope="col" className="px-6 py-4 font-medium text-zinc-400">Room</th>
                <th scope="col" className="px-6 py-4 font-medium text-zinc-400">Check In</th>
                <th scope="col" className="px-6 py-4 font-medium text-zinc-400">Check Out</th>
                <th scope="col" className="px-6 py-4 font-medium text-zinc-400">Status</th>
                <th scope="col" className="px-6 py-4 font-medium text-zinc-400 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {error || !reservations?.length ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-zinc-500">
                    No reservations found.
                  </td>
                </tr>
              ) : (
                reservations.map((res: any) => (
                  <tr key={res.id} className="hover:bg-zinc-800/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-zinc-100">
                      {res.guests?.first_name} {res.guests?.last_name}
                    </td>
                    <td className="px-6 py-4">{res.rooms?.room_number || 'Unassigned'}</td>
                    <td className="px-6 py-4">{new Date(res.check_in_date).toLocaleDateString()}</td>
                    <td className="px-6 py-4">{new Date(res.check_out_date).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        res.status === 'confirmed' ? 'bg-blue-500/10 text-blue-500' :
                        res.status === 'checked_in' ? 'bg-green-500/10 text-green-500' :
                        res.status === 'checked_out' ? 'bg-zinc-500/10 text-zinc-400' :
                        'bg-red-500/10 text-red-500'
                      }`}>
                        {res.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">${res.total_amount}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
