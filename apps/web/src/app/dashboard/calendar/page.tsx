import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function CalendarPage(props: { searchParams?: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // RBAC
  const { data: userData } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  if (userData?.role === 'housekeeper') {
    redirect('/dashboard?error=Unauthorized')
  }

  // Get current month
  const today = new Date()
  const year = today.getFullYear()
  const month = today.getMonth() // 0-indexed
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  
  const monthStart = new Date(year, month, 1).toISOString().split('T')[0]
  const monthEnd = new Date(year, month + 1, 0).toISOString().split('T')[0]

  // Fetch Rooms
  const { data: rooms } = await supabase
    .from('rooms')
    .select('id, room_number, room_types(name)')
    .order('room_number')

  // Fetch Reservations overlapping this month
  const { data: reservations } = await supabase
    .from('reservations')
    .select(`
      id,
      room_id,
      check_in_date,
      check_out_date,
      status,
      guests ( first_name, last_name )
    `)
    .not('room_id', 'is', null)
    .gte('check_out_date', monthStart)
    .lte('check_in_date', monthEnd)

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1)

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Tape Chart</h1>
        <p className="text-zinc-400 mt-1">
          {today.toLocaleString('default', { month: 'long' })} {year}
        </p>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900 shadow-sm overflow-x-auto">
        <div className="min-w-[1000px]">
          {/* Header Row: Days */}
          <div className="flex border-b border-zinc-800 bg-zinc-950/50">
            <div className="w-48 shrink-0 border-r border-zinc-800 p-3 flex items-center justify-center font-medium text-zinc-400 text-sm">
              Room
            </div>
            <div className="flex-1 flex relative">
              {daysArray.map(day => {
                const isToday = day === today.getDate()
                return (
                  <div key={day} className={`flex-1 min-w-[40px] border-r border-zinc-800/50 p-2 text-center text-xs font-medium ${isToday ? 'bg-primary/20 text-primary' : 'text-zinc-500'}`}>
                    {day}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Body Rows: Rooms */}
          {!rooms?.length ? (
            <div className="p-8 text-center text-zinc-500">No rooms found. Add rooms to view the calendar.</div>
          ) : (
            <div className="divide-y divide-zinc-800">
              {rooms.map((room: any) => {
                // Find reservations for this room
                const roomRes = reservations?.filter(r => r.room_id === room.id) || []

                return (
                  <div key={room.id} className="flex relative hover:bg-zinc-800/20 group">
                    <div className="w-48 shrink-0 border-r border-zinc-800 p-3 bg-zinc-900 group-hover:bg-zinc-800/40 z-10">
                      <div className="font-bold text-zinc-200">Room {room.room_number}</div>
                      <div className="text-xs text-zinc-500 truncate">{room.room_types?.name}</div>
                    </div>
                    
                    <div className="flex-1 flex relative">
                      {/* Grid Lines */}
                      {daysArray.map(day => (
                        <div key={day} className="flex-1 min-w-[40px] border-r border-zinc-800/30 h-full" />
                      ))}

                      {/* Reservation Blocks */}
                      {roomRes.map((res: any) => {
                        const inDate = new Date(res.check_in_date)
                        const outDate = new Date(res.check_out_date)
                        
                        // Calculate position and width based on month view
                        let startDay = inDate.getDate()
                        let span = Math.ceil((outDate.getTime() - inDate.getTime()) / (1000 * 60 * 60 * 24))
                        
                        // Handle overlaps outside current month
                        if (inDate.getMonth() !== month) {
                          startDay = 1
                          span = Math.ceil((outDate.getTime() - new Date(year, month, 1).getTime()) / (1000 * 60 * 60 * 24))
                        }
                        if (outDate.getMonth() !== month) {
                          span = daysInMonth - startDay + 1
                        }

                        // Protect against negative spans or invalid dates
                        if (span <= 0) return null

                        const leftPercent = ((startDay - 1) / daysInMonth) * 100
                        const widthPercent = (span / daysInMonth) * 100

                        const colorClass = 
                          res.status === 'confirmed' ? 'bg-blue-500/20 border-blue-500/50 text-blue-300' :
                          res.status === 'checked_in' ? 'bg-green-500/20 border-green-500/50 text-green-300' :
                          res.status === 'checked_out' ? 'bg-zinc-500/20 border-zinc-500/50 text-zinc-300' :
                          'bg-red-500/20 border-red-500/50 text-red-300'

                        return (
                          <div 
                            key={res.id}
                            className={`absolute top-1 bottom-1 rounded-md border ${colorClass} p-1 text-xs overflow-hidden flex flex-col justify-center cursor-pointer hover:opacity-80 transition-opacity z-0 shadow-sm`}
                            style={{ 
                              left: `${leftPercent}%`, 
                              width: `calc(${widthPercent}% - 4px)`, // minus gap
                              marginLeft: '2px'
                            }}
                            title={`${res.guests?.first_name} ${res.guests?.last_name} (${res.status})`}
                          >
                            <span className="font-semibold truncate leading-none">
                              {res.guests?.first_name} {res.guests?.last_name}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
