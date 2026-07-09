import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle, CheckCircle2, CalendarDays } from "lucide-react"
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
import { addReservation } from './actions'

export default async function ReservationsPage(props: { searchParams?: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const searchParams = await props.searchParams
  const error = searchParams?.error as string | undefined
  const message = searchParams?.message as string | undefined

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch user tenant
  const { data: userData } = await supabase
    .from('users')
    .select('tenant_id')
    .eq('id', user.id)
    .single()

  const tenantId = userData?.tenant_id
  if (!tenantId) {
    throw new Error('User tenant not found')
  }

  // Fetch existing data for forms
  const [guestsRes, propertiesRes, roomsRes] = await Promise.all([
    supabase.from('guests').select('id, first_name, last_name').order('last_name'),
    supabase.from('properties').select('id, name').order('name'),
    supabase.from('rooms').select('id, room_number, property_id').order('room_number')
  ])

  const guests = guestsRes.data || []
  const properties = propertiesRes.data || []
  const allRooms = roomsRes.data || []

  // Fetch reservations
  const { data: reservations, error: reservationsError } = await supabase
    .from('reservations')
    .select(`
      id,
      check_in_date,
      check_out_date,
      status,
      total_amount,
      guests ( id, first_name, last_name ),
      properties ( id, name ),
      rooms ( id, room_number )
    `)
    .order('check_in_date', { ascending: false })

  return (
    <div className="space-y-10 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground mb-6">Reservations</h1>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {message && (
        <Alert className="border-green-500 text-green-500 bg-green-500/10">
          <CheckCircle2 className="h-4 w-4" />
          <AlertTitle>Success</AlertTitle>
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-foreground">All Bookings</h2>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden shadow-sm">
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-800 hover:bg-transparent bg-zinc-950/50">
                <TableHead className="text-zinc-400">Guest</TableHead>
                <TableHead className="text-zinc-400">Property</TableHead>
                <TableHead className="text-zinc-400">Room</TableHead>
                <TableHead className="text-zinc-400">Dates</TableHead>
                <TableHead className="text-zinc-400">Total</TableHead>
                <TableHead className="text-zinc-400">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reservationsError || !reservations?.length ? (
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableCell colSpan={6} className="h-24 text-center text-zinc-500">
                    No reservations found. Create one below.
                  </TableCell>
                </TableRow>
              ) : (
                reservations.map((res: any) => (
                  <TableRow key={res.id} className="border-zinc-800 hover:bg-zinc-800/50">
                    <TableCell className="font-medium text-zinc-100">
                      {res.guests?.first_name} {res.guests?.last_name}
                    </TableCell>
                    <TableCell className="text-zinc-300">
                      {res.properties?.name}
                    </TableCell>
                    <TableCell className="text-zinc-300">
                      {res.rooms?.room_number || 'Unassigned'}
                    </TableCell>
                    <TableCell className="text-zinc-400">
                      <div className="flex items-center gap-2">
                        <CalendarDays className="h-3 w-3 text-zinc-500" />
                        <span className="text-xs">
                          {new Date(res.check_in_date).toLocaleDateString()} &rarr; {new Date(res.check_out_date).toLocaleDateString()}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-zinc-300 font-medium">
                      ${res.total_amount?.toLocaleString() || '0.00'}
                    </TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold
                        ${res.status === 'confirmed' ? 'bg-blue-500/10 text-blue-500' : 
                          res.status === 'checked_in' ? 'bg-green-500/10 text-green-500' : 
                          res.status === 'checked_out' ? 'bg-zinc-500/10 text-zinc-400' :
                          'bg-red-500/10 text-red-500'}`}
                      >
                        {res.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* Add Reservation Form */}
          <div className="p-6 bg-zinc-950/50 border-t border-zinc-800">
            <h4 className="text-sm font-medium text-zinc-300 mb-4">Create New Reservation</h4>
            <form action={addReservation} className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400" htmlFor="guest_id">Guest</label>
                <select id="guest_id" name="guest_id" required className="flex h-9 w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1 text-sm text-white shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300">
                  <option value="">Select Guest...</option>
                  {guests.map((g: any) => (
                    <option key={g.id} value={g.id}>{g.first_name} {g.last_name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400" htmlFor="property_id">Property</label>
                <select id="property_id" name="property_id" required className="flex h-9 w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1 text-sm text-white shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300">
                  <option value="">Select Property...</option>
                  {properties.map((p: any) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400" htmlFor="room_id">Room</label>
                <select id="room_id" name="room_id" required className="flex h-9 w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1 text-sm text-white shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300">
                  <option value="">Select Room...</option>
                  {allRooms.map((r: any) => (
                    <option key={r.id} value={r.id}>Room {r.room_number}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400" htmlFor="check_in_date">Check-In</label>
                <Input id="check_in_date" name="check_in_date" type="date" required className="bg-zinc-900 border-zinc-700 text-white" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400" htmlFor="check_out_date">Check-Out</label>
                <Input id="check_out_date" name="check_out_date" type="date" required className="bg-zinc-900 border-zinc-700 text-white" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400" htmlFor="total_amount">Total Base Rate ($)</label>
                <Input id="total_amount" name="total_amount" type="number" step="0.01" placeholder="0.00" required className="bg-zinc-900 border-zinc-700 text-white" />
              </div>
              <div className="md:col-span-6 flex justify-end mt-2">
                <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90">
                  Confirm Booking & Open Folio
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
