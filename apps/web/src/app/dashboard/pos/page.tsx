import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle, CheckCircle2, UtensilsCrossed } from "lucide-react"
import { postOutletCharge } from './actions'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export default async function POSPage(props: { searchParams?: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const searchParams = await props.searchParams
  const error = searchParams?.error as string | undefined
  const message = searchParams?.message as string | undefined

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get current tenant's in-house rooms
  const { data: userData } = await supabase
    .from('users')
    .select('tenant_id')
    .eq('id', user.id)
    .single()

  const { data: occupiedRooms } = await supabase
    .from('rooms')
    .select(`
      id,
      room_number,
      reservations!inner (
        id,
        status,
        guests ( first_name, last_name )
      )
    `)
    .eq('property_id', (
        await supabase.from('properties').select('id').eq('tenant_id', userData?.tenant_id).limit(1).single()
    ).data?.id || '')
    .eq('reservations.status', 'checked_in')
    .order('room_number')

  // Get recent outlet charges for today
  const today = new Date().toISOString().split('T')[0]
  
  const { data: recentCharges } = await supabase
    .from('charges')
    .select(`
      id,
      amount,
      description,
      charge_type,
      created_at,
      folios!inner (
        reservations!inner (
          rooms ( room_number ),
          guests ( first_name, last_name )
        )
      )
    `)
    .in('charge_type', ['fnb', 'spa', 'other'])
    .gte('created_at', today)
    .order('created_at', { ascending: false })
    .limit(10)

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center">
          <UtensilsCrossed className="mr-3 h-8 w-8 text-orange-400" />
          Point of Sale (Outlets)
        </h1>
        <p className="text-zinc-400 mt-1">Post restaurant, spa, and mini-bar charges directly to guest rooms.</p>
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

      <div className="grid gap-6 md:grid-cols-3">
        {/* Post Charge Form */}
        <div className="md:col-span-1">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 shadow-sm sticky top-6">
            <h2 className="text-xl font-semibold text-white mb-6">Post to Room</h2>

            <form action={postOutletCharge} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Select Room</label>
                <select 
                  name="room_id" 
                  required
                  className="flex h-10 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">-- Choose Occupied Room --</option>
                  {occupiedRooms?.map((room: any) => (
                    <option key={room.id} value={room.id}>
                      Room {room.room_number} - {room.reservations[0].guests?.first_name} {room.reservations[0].guests?.last_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Department / Type</label>
                <select 
                  name="charge_type" 
                  required
                  className="flex h-10 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="fnb">Food & Beverage (Restaurant/Bar)</option>
                  <option value="spa">Spa & Wellness</option>
                  <option value="other">Mini-Bar / Laundry / Other</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Amount ($)</label>
                <Input 
                  name="amount" 
                  type="number" 
                  step="0.01" 
                  placeholder="0.00"
                  required 
                  className="bg-zinc-950 border-zinc-800"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Receipt / Description</label>
                <Input 
                  name="description" 
                  placeholder="e.g. Dinner Receipt #4029"
                  required 
                  className="bg-zinc-950 border-zinc-800"
                />
              </div>

              <Button type="submit" className="w-full bg-orange-600 hover:bg-orange-700 text-white mt-4">
                Post Charge to Folio
              </Button>
            </form>
          </div>
        </div>

        {/* Recent Outlet Charges */}
        <div className="md:col-span-2 space-y-6">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-zinc-800 bg-zinc-950/50">
              <h2 className="font-semibold text-white">Today's Outlet Postings</h2>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableHead className="text-zinc-400">Time</TableHead>
                  <TableHead className="text-zinc-400">Room</TableHead>
                  <TableHead className="text-zinc-400">Guest</TableHead>
                  <TableHead className="text-zinc-400">Description</TableHead>
                  <TableHead className="text-zinc-400 text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!recentCharges?.length ? (
                  <TableRow className="border-zinc-800 hover:bg-transparent">
                    <TableCell colSpan={5} className="h-24 text-center text-zinc-500">
                      No outlet charges posted today.
                    </TableCell>
                  </TableRow>
                ) : (
                  recentCharges.map((charge: any) => {
                    const room = charge.folios?.reservations?.rooms?.room_number
                    const guest = charge.folios?.reservations?.guests
                    return (
                      <TableRow key={charge.id} className="border-zinc-800 hover:bg-zinc-800/50">
                        <TableCell className="font-medium text-zinc-300">
                          {new Date(charge.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          <span className="ml-2 inline-flex items-center rounded-full bg-zinc-800 px-2 py-0.5 text-xs font-medium text-zinc-400 uppercase">
                            {charge.charge_type}
                          </span>
                        </TableCell>
                        <TableCell className="font-bold text-white">{room}</TableCell>
                        <TableCell className="text-zinc-300">
                          {guest ? `${guest.first_name} ${guest.last_name}` : 'Unknown'}
                        </TableCell>
                        <TableCell className="text-zinc-300">{charge.description}</TableCell>
                        <TableCell className="text-right text-orange-400 font-medium">
                          ${Number(charge.amount).toFixed(2)}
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
    </div>
  )
}
