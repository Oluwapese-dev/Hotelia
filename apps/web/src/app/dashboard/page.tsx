import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { createClient } from '@/utils/supabase/server'

export default async function DashboardPage() {
  const supabase = await createClient()

  // Fetch Total Revenue
  const { data: reservations } = await supabase
    .from('reservations')
    .select('total_amount')
  
  const totalRevenue = reservations?.reduce((sum, res) => sum + (Number(res.total_amount) || 0), 0) || 0

  // Fetch Rooms
  const { data: rooms } = await supabase
    .from('rooms')
    .select('status')
  
  const totalRooms = rooms?.length || 0
  const availableRooms = rooms?.filter(r => r.status === 'clean').length || 0
  const occupancyRate = totalRooms > 0 ? Math.round(((totalRooms - availableRooms) / totalRooms) * 100) : 0

  // Fetch Guests
  const { count: guestsCount } = await supabase
    .from('guests')
    .select('*', { count: 'exact', head: true })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-white">Overview</h1>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-zinc-800 bg-zinc-900/50 text-zinc-100 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-300">Total Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(totalRevenue)}
            </div>
            <p className="text-xs text-zinc-500 mt-1">All time revenue</p>
          </CardContent>
        </Card>
        
        <Card className="border-zinc-800 bg-zinc-900/50 text-zinc-100 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-300">Occupancy Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{occupancyRate}%</div>
            <p className="text-xs text-zinc-500 mt-1">Based on {totalRooms} total rooms</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-800 bg-zinc-900/50 text-zinc-100 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-300">Available Rooms</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{availableRooms}</div>
            <p className="text-xs text-zinc-500 mt-1">Out of {totalRooms} total rooms</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-800 bg-zinc-900/50 text-zinc-100 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-300">Total Guests</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{guestsCount || 0}</div>
            <p className="text-xs text-zinc-500 mt-1">Registered in system</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
