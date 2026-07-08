import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'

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
        <Link 
          href="/dashboard/rooms/new"
          className="rounded-md bg-white px-4 py-2 text-sm font-medium text-zinc-900 shadow hover:bg-zinc-200"
        >
          Add Room
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {error || !rooms?.length ? (
          <div className="col-span-full rounded-md border border-zinc-800 bg-zinc-900 p-8 text-center text-zinc-500">
            No rooms found in the property.
          </div>
        ) : (
          rooms.map((room: any) => (
            <div key={room.id} className="flex flex-col rounded-xl border border-zinc-800 bg-zinc-900 shadow overflow-hidden">
              <div className="p-5 flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-bold text-white">Room {room.room_number}</h3>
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
              </div>
              <div className="mt-auto border-t border-zinc-800 bg-zinc-950/50 p-4 px-5 text-sm text-zinc-400 flex justify-between">
                <span>Capacity: {room.room_types?.capacity}</span>
                <span>${room.room_types?.base_price}/night</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
