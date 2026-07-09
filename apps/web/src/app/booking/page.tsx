import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Users, Wifi, Coffee, Tv, BedDouble } from "lucide-react"

export default async function BookingSearchPage() {
  const supabase = await createClient()

  // For the demo, we fetch the first property available
  const { data: properties } = await supabase
    .from('properties')
    .select('id, name, tenant_id')
    .limit(1)
    .single()

  const { data: roomTypes } = await supabase
    .from('room_types')
    .select('*')
    .eq('property_id', properties?.id || '')
    .order('base_price', { ascending: true })

  return (
    <div>
      {/* Hero Search Area */}
      <div className="relative overflow-hidden bg-zinc-950 py-24 sm:py-32">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=2940&auto=format&fit=crop')] bg-cover bg-center opacity-20"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 to-transparent"></div>
        <div className="relative mx-auto max-w-7xl px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl mb-6">
            Welcome to {properties?.name || 'Grand Hotel'}
          </h1>
          <p className="text-lg leading-8 text-zinc-300 max-w-2xl mx-auto mb-10">
            Experience luxury and comfort in the heart of the city. Select your dates and discover our exquisite rooms.
          </p>

          {/* Simple Date Search Form */}
          <div className="max-w-3xl mx-auto bg-zinc-900/80 backdrop-blur-xl border border-zinc-800 p-4 rounded-2xl flex flex-col md:flex-row gap-4">
            <div className="flex-1 flex flex-col text-left">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1 px-2">Check-in</label>
              <input type="date" className="bg-zinc-950 border border-zinc-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div className="flex-1 flex flex-col text-left">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1 px-2">Check-out</label>
              <input type="date" className="bg-zinc-950 border border-zinc-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div className="flex items-end">
              <Button className="h-12 px-8 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg w-full md:w-auto">
                Check Availability
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Available Rooms List */}
      <div className="max-w-7xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-white mb-10">Our Accommodations</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {roomTypes?.map((room) => (
            <div key={room.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden hover:border-zinc-700 transition-colors group">
              <div className="aspect-[4/3] bg-zinc-800 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 to-transparent z-10"></div>
                {/* Fallback image */}
                <div className="absolute inset-0 bg-zinc-800 flex items-center justify-center text-zinc-700">
                  <BedDouble className="h-16 w-16" />
                </div>
              </div>
              
              <div className="p-6 relative z-20 -mt-16">
                <div className="bg-indigo-600 inline-block px-3 py-1 rounded-full text-xs font-bold text-white mb-3">
                  ${room.base_price} / night
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">{room.name}</h3>
                <p className="text-zinc-400 text-sm mb-6 line-clamp-2">
                  {room.description || "A beautiful, well-appointed room perfect for your stay. Features all modern amenities."}
                </p>
                
                <div className="flex items-center gap-4 text-zinc-500 text-sm mb-6">
                  <div className="flex items-center gap-1.5" title="Capacity">
                    <Users className="h-4 w-4" />
                    <span>{room.capacity || 2}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Wifi className="h-4 w-4" />
                    <span>Free</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Tv className="h-4 w-4" />
                    <span>TV</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Coffee className="h-4 w-4" />
                    <span>Maker</span>
                  </div>
                </div>

                <Link href={`/booking/checkout?room_type_id=${room.id}&tenant_id=${properties?.tenant_id}&property_id=${properties?.id}`}>
                  <Button className="w-full bg-white text-black hover:bg-zinc-200 font-bold rounded-xl h-12">
                    Book Now
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
