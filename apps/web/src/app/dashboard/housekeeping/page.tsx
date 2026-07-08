import { updateRoomStatus } from '../../actions'
import { createClient } from '@/utils/supabase/server'

export default async function HousekeepingPage() {
  const supabase = await createClient()

  const { data: rooms } = await supabase
    .from('rooms')
    .select('id, room_number, status, room_types(name)')
    .order('room_number')

  const columns = ['clean', 'dirty', 'maintenance']
  const roomsByStatus = columns.reduce((acc, status) => {
    acc[status] = rooms?.filter(r => r.status === status) || []
    return acc
  }, {} as Record<string, any[]>)

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-white">Housekeeping Board</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1 min-h-0">
        {columns.map(status => (
          <div key={status} className="flex flex-col rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
            <h2 className="font-semibold text-zinc-100 capitalize mb-4 flex items-center justify-between">
              {status}
              <span className="bg-zinc-800 text-zinc-400 text-xs py-0.5 px-2 rounded-full">
                {roomsByStatus[status].length}
              </span>
            </h2>
            <div className="flex-1 overflow-y-auto space-y-3 pr-2">
              {roomsByStatus[status].map(room => (
                <div key={room.id} className="rounded-lg border border-zinc-800 bg-zinc-900 p-4 shadow-sm">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-white">Room {room.room_number}</h3>
                      <p className="text-xs text-zinc-500">{room.room_types?.name}</p>
                    </div>
                  </div>
                  <form action={updateRoomStatus} className="mt-4 flex gap-2">
                    <input type="hidden" name="room_id" value={room.id} />
                    {columns.filter(c => c !== status).map(targetStatus => (
                      <button
                        key={targetStatus}
                        type="submit"
                        name="new_status"
                        value={targetStatus}
                        className="flex-1 rounded border border-zinc-700 bg-zinc-800 py-1 text-xs font-medium text-zinc-300 hover:bg-zinc-700 hover:text-white transition-colors capitalize"
                      >
                        {targetStatus}
                      </button>
                    ))}
                  </form>
                </div>
              ))}
              {roomsByStatus[status].length === 0 && (
                <div className="text-center text-sm text-zinc-500 italic py-8 border-2 border-dashed border-zinc-800 rounded-lg">
                  No rooms
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
