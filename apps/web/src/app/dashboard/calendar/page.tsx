import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'

export default async function CalendarPage() {
  const supabase = await createClient()

  // Fetch rooms
  const { data: rooms } = await supabase
    .from('rooms')
    .select('id, room_number')
    .order('room_number')

  // Fetch upcoming reservations
  const { data: reservations } = await supabase
    .from('reservations')
    .select('id, check_in_date, check_out_date, room_id, guests(first_name, last_name)')

  // Simple 14-day calendar from today
  const today = new Date()
  const days = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date(today)
    d.setDate(d.getDate() + i)
    return d
  })

  // Group reservations by room
  const reservationsByRoom = (reservations || []).reduce((acc: any, res: any) => {
    if (res.room_id) {
      if (!acc[res.room_id]) acc[res.room_id] = []
      acc[res.room_id].push(res)
    }
    return acc
  }, {})

  return (
    <div className="space-y-6 flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-white">Calendar</h1>
        <Link href="/dashboard/reservations/new" className="rounded-md bg-white px-4 py-2 text-sm font-medium text-zinc-900 shadow hover:bg-zinc-200">
          New Booking
        </Link>
      </div>

      <div className="flex-1 overflow-auto rounded-md border border-zinc-800 bg-zinc-900">
        <div className="min-w-[1000px]">
          {/* Header Row: Dates */}
          <div className="flex border-b border-zinc-800 bg-zinc-900/50">
            <div className="w-32 flex-shrink-0 border-r border-zinc-800 p-3 text-xs font-semibold uppercase text-zinc-400">
              Room
            </div>
            {days.map((day, i) => (
              <div key={i} className="flex-1 border-r border-zinc-800 p-2 text-center">
                <div className="text-xs text-zinc-500">{day.toLocaleDateString('en-US', { weekday: 'short' })}</div>
                <div className="font-semibold text-zinc-300">{day.getDate()}</div>
              </div>
            ))}
          </div>

          {/* Body Rows: Rooms */}
          {rooms?.map(room => (
            <div key={room.id} className="flex border-b border-zinc-800 hover:bg-zinc-800/20 transition-colors relative h-16">
              <div className="w-32 flex-shrink-0 border-r border-zinc-800 p-3 font-medium text-zinc-300 flex items-center">
                {room.room_number}
              </div>
              
              {/* Day cells (background grid) */}
              {days.map((day, i) => (
                <div key={i} className="flex-1 border-r border-zinc-800 h-full"></div>
              ))}

              {/* Reservation Blocks overlaid */}
              {reservationsByRoom[room.id]?.map((res: any) => {
                const checkIn = new Date(res.check_in_date)
                const checkOut = new Date(res.check_out_date)
                checkIn.setHours(0,0,0,0)
                checkOut.setHours(0,0,0,0)
                const startDay = days[0]
                const endDay = days[days.length - 1]

                // If reservation is completely outside our 14 day view, skip
                if (checkOut <= startDay || checkIn >= endDay) return null

                // Calculate visual offsets
                const msPerDay = 24 * 60 * 60 * 1000
                
                let startOffsetDays = (checkIn.getTime() - startDay.getTime()) / msPerDay
                let durationDays = (checkOut.getTime() - checkIn.getTime()) / msPerDay

                // Clamp to view
                if (startOffsetDays < 0) {
                  durationDays += startOffsetDays
                  startOffsetDays = 0
                }
                if (startOffsetDays + durationDays > 14) {
                  durationDays = 14 - startOffsetDays
                }

                // CSS absolute positioning
                // 32 = w-32 (8rem = 128px) for room column. We use percentages for the rest.
                const left = `calc(8rem + ${startOffsetDays * (100 / 14)}% + 4px)`
                const width = `calc(${durationDays * (100 / 14)}% - 8px)`

                return (
                  <div 
                    key={res.id} 
                    className="absolute top-2 bottom-2 rounded bg-blue-500/20 border border-blue-500/50 px-2 flex items-center truncate text-xs text-blue-400 font-medium z-10 hover:bg-blue-500/30 transition-colors cursor-pointer"
                    style={{ left, width }}
                    title={`${res.guests?.first_name} ${res.guests?.last_name}`}
                  >
                    {res.guests?.first_name} {res.guests?.last_name}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
