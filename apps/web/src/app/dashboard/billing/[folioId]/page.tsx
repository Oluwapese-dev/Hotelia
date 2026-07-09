import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { addCharge, closeFolio } from '../actions'

export default async function FolioDetailsPage(
  props: { params: Promise<{ folioId: string }> }
) {
  const params = await props.params;
  const folioId = params.folioId
  const supabase = await createClient()

  const { data: folio, error } = await supabase
    .from('folios')
    .select(`
      id,
      status,
      created_at,
      reservations (
        id,
        check_in_date,
        check_out_date,
        total_amount,
        guests ( first_name, last_name, email, phone ),
        rooms ( room_number )
      ),
      charges (
        id,
        amount,
        description,
        charge_type,
        created_at
      )
    `)
    .eq('id', folioId)
    .single()

  if (error || !folio) {
    notFound()
  }

  const guest = folio.reservations?.guests
  const room = folio.reservations?.rooms
  const checkIn = new Date(folio.reservations?.check_in_date).toLocaleDateString()
  const checkOut = new Date(folio.reservations?.check_out_date).toLocaleDateString()
  
  // Base room rate from reservation
  const baseRate = Number(folio.reservations?.total_amount) || 0
  
  // Sort charges by date
  const charges = folio.charges?.sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()) || []
  const totalCharges = charges.reduce((sum: number, charge: any) => sum + Number(charge.amount), 0)

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/dashboard/billing">
            <Button variant="outline" size="sm" className="border-zinc-700 hover:bg-zinc-800 text-zinc-300">
              &larr; Back
            </Button>
          </Link>
          <h1 className="text-3xl font-bold tracking-tight text-white">Folio Details</h1>
          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            folio.status === 'open' ? 'bg-blue-500/10 text-blue-500' : 'bg-zinc-500/10 text-zinc-400'
          }`}>
            {folio.status.toUpperCase()}
          </span>
        </div>
        
        {folio.status === 'open' && (
          <form action={closeFolio}>
            <input type="hidden" name="folio_id" value={folio.id} />
            <Button type="submit" variant="destructive" className="bg-red-500/10 text-red-500 hover:bg-red-500/20 hover:text-red-400 border border-red-500/20">
              Close Folio
            </Button>
          </form>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Guest Info */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 shadow-sm space-y-4">
          <h3 className="text-lg font-medium text-white border-b border-zinc-800 pb-2">Guest Information</h3>
          <div className="space-y-1">
            <p className="text-sm font-medium text-zinc-300">{guest?.first_name} {guest?.last_name}</p>
            <p className="text-sm text-zinc-500">{guest?.email || 'No email'}</p>
            <p className="text-sm text-zinc-500">{guest?.phone || 'No phone'}</p>
          </div>
        </div>

        {/* Reservation Info */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 shadow-sm space-y-4 md:col-span-2">
          <h3 className="text-lg font-medium text-white border-b border-zinc-800 pb-2">Stay Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-zinc-500">Room</p>
              <p className="text-sm font-medium text-zinc-300">{room?.room_number ? `Room ${room.room_number}` : 'Unassigned'}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500">Reservation Total</p>
              <p className="text-sm font-medium text-zinc-300">${baseRate.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500">Check In</p>
              <p className="text-sm font-medium text-zinc-300">{checkIn}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500">Check Out</p>
              <p className="text-sm font-medium text-zinc-300">{checkOut}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charges Section */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/50">
          <h3 className="text-lg font-medium text-white">Itemized Charges</h3>
          <div className="text-xl font-bold text-white">
            Total Balance: ${(baseRate + totalCharges).toFixed(2)}
          </div>
        </div>
        
        <Table>
          <TableHeader>
            <TableRow className="border-zinc-800 hover:bg-transparent bg-zinc-950/50">
              <TableHead className="text-zinc-400">Date</TableHead>
              <TableHead className="text-zinc-400">Description</TableHead>
              <TableHead className="text-zinc-400">Type</TableHead>
              <TableHead className="text-zinc-400 text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {/* Base Room Rate */}
            <TableRow className="border-zinc-800 hover:bg-zinc-800/50">
              <TableCell className="text-zinc-300">{checkIn}</TableCell>
              <TableCell className="font-medium text-zinc-100">Room Rate (Base Reservation)</TableCell>
              <TableCell>
                <span className="inline-flex items-center rounded-full bg-blue-500/10 px-2 py-0.5 text-xs font-semibold text-blue-500">
                  room
                </span>
              </TableCell>
              <TableCell className="text-right text-zinc-300">${baseRate.toFixed(2)}</TableCell>
            </TableRow>

            {/* Additional Charges */}
            {charges.map((charge: any) => (
              <TableRow key={charge.id} className="border-zinc-800 hover:bg-zinc-800/50">
                <TableCell className="text-zinc-400 text-sm">{new Date(charge.created_at).toLocaleString()}</TableCell>
                <TableCell className="text-zinc-300">{charge.description}</TableCell>
                <TableCell>
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                    charge.charge_type === 'fnb' ? 'bg-orange-500/10 text-orange-500' :
                    charge.charge_type === 'spa' ? 'bg-teal-500/10 text-teal-500' :
                    'bg-purple-500/10 text-purple-500'
                  }`}>
                    {charge.charge_type}
                  </span>
                </TableCell>
                <TableCell className="text-right text-zinc-300">${Number(charge.amount).toFixed(2)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {/* Add Charge Form */}
        {folio.status === 'open' && (
          <div className="p-6 bg-zinc-950/50 border-t border-zinc-800">
            <h4 className="text-sm font-medium text-zinc-300 mb-4">Add New Charge</h4>
            <form action={addCharge} className="flex gap-4 items-end">
              <input type="hidden" name="folio_id" value={folio.id} />
              
              <div className="space-y-2 flex-1">
                <label className="text-xs font-medium text-zinc-400" htmlFor="description">Description</label>
                <Input id="description" name="description" placeholder="e.g. Room Service, Mini Bar" required className="bg-zinc-900 border-zinc-700 text-white" />
              </div>

              <div className="space-y-2 w-40">
                <label className="text-xs font-medium text-zinc-400" htmlFor="charge_type">Type</label>
                <select id="charge_type" name="charge_type" required className="flex h-9 w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1 text-sm text-white shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300">
                  <option value="fnb">Food & Bev</option>
                  <option value="spa">Spa</option>
                  <option value="room">Room</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="space-y-2 w-32">
                <label className="text-xs font-medium text-zinc-400" htmlFor="amount">Amount ($)</label>
                <Input id="amount" name="amount" type="number" step="0.01" required className="bg-zinc-900 border-zinc-700 text-white" />
              </div>

              <Button type="submit" className="bg-zinc-100 text-zinc-900 hover:bg-zinc-300">Add Charge</Button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
