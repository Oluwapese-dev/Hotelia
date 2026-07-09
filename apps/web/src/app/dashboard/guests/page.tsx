import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"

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
        <Link href="/dashboard/guests/new">
          <Button>Add Guest</Button>
        </Link>
      </div>

      <div className="rounded-md border border-zinc-800 bg-zinc-900 overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-800 hover:bg-transparent">
                <TableHead className="text-zinc-400">Name</TableHead>
                <TableHead className="text-zinc-400">Contact</TableHead>
                <TableHead className="text-zinc-400">Status</TableHead>
                <TableHead className="text-zinc-400 text-right">Loyalty Points</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {error || !guests?.length ? (
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableCell colSpan={4} className="h-24 text-center text-zinc-500">
                    No guests found.
                  </TableCell>
                </TableRow>
              ) : (
                guests.map((guest: any) => (
                  <TableRow key={guest.id} className="border-zinc-800 hover:bg-zinc-800/50">
                    <TableCell className="font-medium text-zinc-100">
                      {guest.first_name} {guest.last_name}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-zinc-300">{guest.email || 'No email'}</span>
                        <span className="text-xs text-zinc-500">{guest.phone || 'No phone'}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {guest.vip_status ? (
                        <span className="inline-flex items-center rounded-full bg-purple-500/10 px-2.5 py-0.5 text-xs font-semibold text-purple-500">
                          VIP
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-zinc-500/10 px-2.5 py-0.5 text-xs font-semibold text-zinc-400">
                          Standard
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right text-zinc-300">
                      {guest.loyalty_points.toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}
