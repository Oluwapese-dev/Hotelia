import { createRoom } from '../../actions'
import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'

export default async function NewRoomPage() {
  const supabase = await createClient()

  // Fetch properties and room types for the dropdowns
  const { data: properties } = await supabase.from('properties').select('id, name')
  const { data: roomTypes } = await supabase.from('room_types').select('id, name, property_id')

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-white">Add New Room</h1>
        <Link href="/dashboard/rooms" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">
          Cancel
        </Link>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 shadow-sm">
        <form action={createRoom} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none text-zinc-300" htmlFor="room_number">
                Room Number
              </label>
              <input
                id="room_number"
                name="room_number"
                required
                className="flex h-9 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-1 text-sm text-white shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none text-zinc-300" htmlFor="status">
                Initial Status
              </label>
              <select
                id="status"
                name="status"
                defaultValue="clean"
                className="flex h-9 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-1 text-sm text-white shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300"
              >
                <option value="clean">Clean</option>
                <option value="dirty">Dirty</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none text-zinc-300" htmlFor="property_id">
                Property
              </label>
              <select
                id="property_id"
                name="property_id"
                required
                className="flex h-9 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-1 text-sm text-white shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300"
              >
                <option value="">Select a property</option>
                {properties?.map(prop => (
                  <option key={prop.id} value={prop.id}>{prop.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none text-zinc-300" htmlFor="room_type_id">
                Room Type
              </label>
              <select
                id="room_type_id"
                name="room_type_id"
                required
                className="flex h-9 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-1 text-sm text-white shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300"
              >
                <option value="">Select a room type</option>
                {roomTypes?.map(type => (
                  <option key={type.id} value={type.id}>{type.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button
              type="submit"
              className="inline-flex h-9 items-center justify-center rounded-md bg-white px-8 py-2 text-sm font-medium text-zinc-900 shadow transition-colors hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950"
            >
              Add Room
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
