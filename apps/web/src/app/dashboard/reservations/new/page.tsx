import { createReservation } from '../../actions'
import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export default async function NewReservationPage() {
  const supabase = await createClient()

  // Fetch properties, guests, and rooms for the dropdowns
  const { data: properties } = await supabase.from('properties').select('id, name')
  const { data: guests } = await supabase.from('guests').select('id, first_name, last_name, email')
  const { data: rooms } = await supabase.from('rooms').select('id, room_number')

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-white">New Reservation</h1>
        <Link href="/dashboard/reservations" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">
          Cancel
        </Link>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 shadow-sm">
        <form action={createReservation} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none text-zinc-300" htmlFor="guest_id">
                Guest
              </label>
              <select
                id="guest_id"
                name="guest_id"
                required
                className="flex h-9 w-full rounded-md border border-zinc-700 bg-zinc-800/50 px-3 py-1 text-sm text-white shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300"
              >
                <option value="">Select a guest</option>
                {guests?.map(guest => (
                  <option key={guest.id} value={guest.id}>
                    {guest.first_name} {guest.last_name} {guest.email ? `(${guest.email})` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none text-zinc-300" htmlFor="property_id">
                Property
              </label>
              <select
                id="property_id"
                name="property_id"
                required
                className="flex h-9 w-full rounded-md border border-zinc-700 bg-zinc-800/50 px-3 py-1 text-sm text-white shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300"
              >
                <option value="">Select a property</option>
                {properties?.map(prop => (
                  <option key={prop.id} value={prop.id}>{prop.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none text-zinc-300" htmlFor="check_in_date">
                Check In Date
              </label>
              <Input
                id="check_in_date"
                name="check_in_date"
                type="date"
                required
                className="bg-zinc-800/50 border-zinc-700 text-white"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none text-zinc-300" htmlFor="check_out_date">
                Check Out Date
              </label>
              <Input
                id="check_out_date"
                name="check_out_date"
                type="date"
                required
                className="bg-zinc-800/50 border-zinc-700 text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none text-zinc-300" htmlFor="room_id">
                Assign Room (Optional)
              </label>
              <select
                id="room_id"
                name="room_id"
                className="flex h-9 w-full rounded-md border border-zinc-700 bg-zinc-800/50 px-3 py-1 text-sm text-white shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300"
              >
                <option value="">None (Auto-assign later)</option>
                {rooms?.map(room => (
                  <option key={room.id} value={room.id}>Room {room.room_number}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none text-zinc-300" htmlFor="total_amount">
                Total Amount ($)
              </label>
              <Input
                id="total_amount"
                name="total_amount"
                type="number"
                step="0.01"
                min="0"
                required
                className="bg-zinc-800/50 border-zinc-700 text-white"
              />
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <Button type="submit" size="lg">
              Create Booking
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
