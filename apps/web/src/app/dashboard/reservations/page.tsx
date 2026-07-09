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
        <Link href="/dashboard/reservations/new">
          <Button>New Reservation</Button>
        </Link>
      </div>

      <div className="rounded-md border border-zinc-800 bg-zinc-900 overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-800 hover:bg-transparent">
                <TableHead className="text-zinc-400">Guest</TableHead>
                <TableHead className="text-zinc-400">Room</TableHead>
                <TableHead className="text-zinc-400">Check In</TableHead>
                <TableHead className="text-zinc-400">Check Out</TableHead>
                <TableHead className="text-zinc-400">Status</TableHead>
                <TableHead className="text-zinc-400 text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {error || !reservations?.length ? (
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableCell colSpan={6} className="h-24 text-center text-zinc-500">
                    No reservations found.
                  </TableCell>
                </TableRow>
              ) : (
                reservations.map((res: any) => (
                  <TableRow key={res.id} className="border-zinc-800 hover:bg-zinc-800/50">
                    <TableCell className="font-medium text-zinc-100">
                      {res.guests?.first_name} {res.guests?.last_name}
                    </TableCell>
                    <TableCell className="text-zinc-300">{res.rooms?.room_number || 'Unassigned'}</TableCell>
                    <TableCell className="text-zinc-300">{new Date(res.check_in_date).toLocaleDateString()}</TableCell>
                    <TableCell className="text-zinc-300">{new Date(res.check_out_date).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        res.status === 'confirmed' ? 'bg-blue-500/10 text-blue-500' :
                        res.status === 'checked_in' ? 'bg-green-500/10 text-green-500' :
                        res.status === 'checked_out' ? 'bg-zinc-500/10 text-zinc-400' :
                        'bg-red-500/10 text-red-500'
                      }`}>
                        {res.status.replace('_', ' ')}
                      </span>
                    </TableCell>
                    <TableCell className="text-right text-zinc-300">${res.total_amount}</TableCell>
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
