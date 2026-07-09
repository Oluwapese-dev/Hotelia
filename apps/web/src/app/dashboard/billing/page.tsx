import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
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

export default async function BillingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: userData } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  const role = userData?.role
  if (role === 'housekeeper') {
    redirect('/dashboard?error=Unauthorized')
  }

  // Fetch all folios, joined with reservation details (guest and room)
  const { data: folios, error } = await supabase
    .from('folios')
    .select(`
      id,
      status,
      reservations (
        id,
        check_in_date,
        check_out_date,
        guests ( first_name, last_name ),
        rooms ( room_number )
      ),
      charges ( amount )
    `)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-white">Billing & Folios</h1>
      </div>

      <div className="rounded-md border border-zinc-800 bg-zinc-900 overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-800 hover:bg-transparent">
                <TableHead className="text-zinc-400">Guest</TableHead>
                <TableHead className="text-zinc-400">Room</TableHead>
                <TableHead className="text-zinc-400">Stay Dates</TableHead>
                <TableHead className="text-zinc-400">Status</TableHead>
                <TableHead className="text-zinc-400 text-right">Balance</TableHead>
                <TableHead className="text-zinc-400 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {error || !folios?.length ? (
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableCell colSpan={6} className="h-24 text-center text-zinc-500">
                    No folios found.
                  </TableCell>
                </TableRow>
              ) : (
                folios.map((folio: any) => {
                  const guest = folio.reservations?.guests
                  const room = folio.reservations?.rooms
                  const checkIn = new Date(folio.reservations?.check_in_date).toLocaleDateString()
                  const checkOut = new Date(folio.reservations?.check_out_date).toLocaleDateString()
                  
                  // Calculate total balance from all charges
                  const balance = folio.charges?.reduce((sum: number, charge: any) => sum + Number(charge.amount), 0) || 0

                  return (
                    <TableRow key={folio.id} className="border-zinc-800 hover:bg-zinc-800/50">
                      <TableCell className="font-medium text-zinc-100">
                        {guest?.first_name} {guest?.last_name}
                      </TableCell>
                      <TableCell className="text-zinc-300">
                        {room?.room_number ? `Room ${room.room_number}` : 'Unassigned'}
                      </TableCell>
                      <TableCell className="text-zinc-300">
                        {checkIn} - {checkOut}
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          folio.status === 'open' ? 'bg-blue-500/10 text-blue-500' : 'bg-zinc-500/10 text-zinc-400'
                        }`}>
                          {folio.status.toUpperCase()}
                        </span>
                      </TableCell>
                      <TableCell className="text-right text-zinc-300">
                        ${balance.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Link href={`/dashboard/billing/${folio.id}`}>
                          <Button variant="outline" size="sm" className="border-zinc-700 hover:bg-zinc-800 text-zinc-300">
                            View Folio
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}
