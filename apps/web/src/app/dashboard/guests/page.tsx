import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'

export default async function GuestsPage() {
  const supabase = await createClient()

  const { data: guests, error } = await supabase
    .from('guests')
    .select(`
      id,
      first_name,
      last_name,
      email,
      phone,
      vip_status,
      loyalty_points
    `)
    .order('last_name', { ascending: true })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-white">Guests</h1>
        <Link 
          href="/dashboard/guests/new"
          className="rounded-md bg-white px-4 py-2 text-sm font-medium text-zinc-900 shadow hover:bg-zinc-200"
        >
          Add Guest
        </Link>
      </div>

      <div className="rounded-md border border-zinc-800 bg-zinc-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-zinc-300">
            <thead className="border-b border-zinc-800 bg-zinc-900/50 text-xs uppercase">
              <tr>
                <th scope="col" className="px-6 py-4 font-medium text-zinc-400">Name</th>
                <th scope="col" className="px-6 py-4 font-medium text-zinc-400">Contact</th>
                <th scope="col" className="px-6 py-4 font-medium text-zinc-400">Status</th>
                <th scope="col" className="px-6 py-4 font-medium text-zinc-400 text-right">Loyalty Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {error || !guests?.length ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-zinc-500">
                    No guests found.
                  </td>
                </tr>
              ) : (
                guests.map((guest: any) => (
                  <tr key={guest.id} className="hover:bg-zinc-800/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-zinc-100">
                      {guest.first_name} {guest.last_name}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span>{guest.email || 'No email'}</span>
                        <span className="text-xs text-zinc-500">{guest.phone || 'No phone'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {guest.vip_status ? (
                        <span className="inline-flex items-center rounded-full bg-purple-500/10 px-2.5 py-0.5 text-xs font-semibold text-purple-500">
                          VIP
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-zinc-500/10 px-2.5 py-0.5 text-xs font-semibold text-zinc-400">
                          Standard
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">{guest.loyalty_points.toLocaleString()}</td>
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
