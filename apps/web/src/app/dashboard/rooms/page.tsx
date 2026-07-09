import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle, CheckCircle2 } from "lucide-react"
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
import { addRoom } from './actions'
import { cookies } from 'next/headers'

export default async function RoomsPage(props: { searchParams?: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const searchParams = await props.searchParams
  const error = searchParams?.error as string | undefined
  const message = searchParams?.message as string | undefined

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // RBAC check
  const { data: userData } = await supabase
    .from('users')
    .select('role, tenant_id')
    .eq('id', user.id)
    .single()

  const role = userData?.role
  if (role === 'housekeeper') {
    redirect('/dashboard?error=Unauthorized')
  }

  const tenantId = userData?.tenant_id
  if (!tenantId) {
    throw new Error('User tenant not found')
  }

  // Fetch properties for the form
  const { data: properties } = await supabase
    .from('properties')
    .select('id, name')
    .eq('tenant_id', tenantId)
    .order('name')

  // Fetch room types for the form
  const { data: allRoomTypes } = await supabase
    .from('room_types')
    .select('id, name, property_id, capacity')
    .order('name')

  const cookieStore = await cookies()
  const activePropertyId = cookieStore.get('active_property_id')?.value

  // Fetch rooms
  let roomsQuery = supabase
    .from('rooms')
    .select(`
      id,
      room_number,
      status,
      created_at,
      properties ( id, name ),
      room_types ( id, name, capacity )
    `)
    
  if (activePropertyId) {
    roomsQuery = roomsQuery.eq('property_id', activePropertyId)
  }
  
  const { data: rooms, error: roomsError } = await roomsQuery.order('room_number', { ascending: true })

  return (
    <div className="space-y-10 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground mb-6">Rooms Inventory</h1>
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
          <h2 className="text-xl font-semibold text-foreground">All Rooms</h2>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden shadow-sm">
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-800 hover:bg-transparent bg-zinc-950/50">
                <TableHead className="text-zinc-400">Room Number</TableHead>
                <TableHead className="text-zinc-400">Property</TableHead>
                <TableHead className="text-zinc-400">Type</TableHead>
                <TableHead className="text-zinc-400">Capacity</TableHead>
                <TableHead className="text-zinc-400">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {roomsError || !rooms?.length ? (
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableCell colSpan={5} className="h-24 text-center text-zinc-500">
                    No rooms found. Add one below.
                  </TableCell>
                </TableRow>
              ) : (
                rooms.map((room: any) => (
                  <TableRow key={room.id} className="border-zinc-800 hover:bg-zinc-800/50">
                    <TableCell className="font-medium text-zinc-100">
                      {room.room_number}
                    </TableCell>
                    <TableCell className="text-zinc-300">
                      {room.properties?.name}
                    </TableCell>
                    <TableCell className="text-zinc-300">
                      {room.room_types?.name}
                    </TableCell>
                    <TableCell className="text-zinc-400">
                      {room.room_types?.capacity} guests
                    </TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold
                        ${room.status === 'clean' ? 'bg-green-500/10 text-green-500' : 
                          room.status === 'dirty' ? 'bg-red-500/10 text-red-500' : 
                          room.status === 'occupied' ? 'bg-blue-500/10 text-blue-500' :
                          'bg-orange-500/10 text-orange-500'}`}
                      >
                        {room.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* Add Room Form */}
          <div className="p-6 bg-zinc-950/50 border-t border-zinc-800">
            <h4 className="text-sm font-medium text-zinc-300 mb-4">Add New Room</h4>
            <form action={addRoom} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400" htmlFor="property_id">Property</label>
                <select id="property_id" name="property_id" required defaultValue={activePropertyId || ""} className="flex h-9 w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1 text-sm text-white shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300">
                  <option value="">Select Property...</option>
                  {properties?.map((p: any) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400" htmlFor="room_type_id">Room Type</label>
                <select id="room_type_id" name="room_type_id" required className="flex h-9 w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1 text-sm text-white shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300">
                  <option value="">Select Room Type...</option>
                  {allRoomTypes?.map((rt: any) => (
                    <option key={rt.id} value={rt.id}>{rt.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400" htmlFor="room_number">Room Number / Name</label>
                <Input id="room_number" name="room_number" placeholder="e.g., 101 or Presidential Suite" required className="bg-zinc-900 border-zinc-700 text-white" />
              </div>
              <div className="flex justify-end mt-2 md:col-span-1">
                <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                  Add Room
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
