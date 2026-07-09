import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default async function RoomsPage() {
  const supabase = await createClient()

  const { data: rooms, error } = await supabase
    .from('rooms')
    .select(`
      id,
      room_number,
      status,
      room_types ( name, base_price, capacity )
    `)
    .order('room_number', { ascending: true })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-white">Rooms</h1>
        <Link href="/dashboard/rooms/new">
          <Button>Add Room</Button>
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {error || !rooms?.length ? (
          <div className="col-span-full rounded-md border border-zinc-800 bg-zinc-900 p-8 text-center text-zinc-500">
            No rooms found in the property.
          </div>
        ) : (
          rooms.map((room: any) => (
            <Card key={room.id} className="flex flex-col border-zinc-800 bg-zinc-900 shadow overflow-hidden">
              <CardHeader className="p-5 flex flex-row items-start justify-between space-y-0">
                <div>
                  <CardTitle className="text-xl font-bold text-white">Room {room.room_number}</CardTitle>
                  <p className="text-sm text-zinc-400 mt-1">{room.room_types?.name}</p>
                </div>
                <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-semibold ${
                  room.status === 'clean' ? 'bg-green-500/10 text-green-500' :
                  room.status === 'dirty' ? 'bg-red-500/10 text-red-500' :
                  room.status === 'maintenance' ? 'bg-yellow-500/10 text-yellow-500' :
                  'bg-blue-500/10 text-blue-500'
                }`}>
                  {room.status}
                </span>
              </CardHeader>
              <div className="mt-auto border-t border-zinc-800 bg-zinc-950/50 p-4 px-5 text-sm text-zinc-400 flex justify-between">
                <span>Capacity: {room.room_types?.capacity}</span>
                <span>${room.room_types?.base_price}/night</span>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
