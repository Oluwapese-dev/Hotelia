import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { DollarSign, BedDouble, CalendarCheck, Users, TrendingUp, Percent } from "lucide-react"
import { RevenueChart } from "@/components/dashboard/revenue-chart"
import { OccupancyChart } from "@/components/dashboard/occupancy-chart"
import { cookies } from 'next/headers'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Check RBAC
  const { data: userData } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  if (userData?.role === 'housekeeper') {
    redirect('/dashboard/housekeeping')
  }

  const cookieStore = await cookies()
  const activePropertyId = cookieStore.get('active_property_id')?.value

  // Base query builder for reservations
  let resQuery = supabase.from('reservations').select('id, total_amount')
  if (activePropertyId) resQuery = resQuery.eq('property_id', activePropertyId)
  
  const { data: reservations } = await resQuery
  const resRevenue = reservations?.reduce((sum, res) => sum + (Number(res.total_amount) || 0), 0) || 0

  // For charges, we would ideally join reservations, but for now we'll just sum all or those linked to the property's reservations
  // A simpler way is to fetch the reservation IDs first
  const reservationIds = reservations?.map(r => r.id) || []
  let chargesRevenue = 0
  if (reservationIds.length > 0) {
    const { data: charges } = await supabase
      .from('charges')
      .select('amount, folios(reservation_id)')
      .in('folios.reservation_id', reservationIds)
    
    // The above is a simplification, but Supabase handles nested selects filtering via inner joins differently.
    // Instead, let's just fetch all charges and filter in memory since this is a mock scale app.
    const { data: allCharges } = await supabase.from('charges').select('amount, folios(reservation_id)')
    const validCharges = allCharges?.filter(c => c.folios && reservationIds.includes((c.folios as any).reservation_id)) || []
    chargesRevenue = validCharges.reduce((sum, charge) => sum + (Number(charge.amount) || 0), 0)
  }
  
  const totalRevenue = resRevenue + chargesRevenue

  // Fetch Total Bookings
  const totalBookings = reservations?.length || 0

  // Fetch Rooms
  let roomsQuery = supabase.from('rooms').select('status')
  if (activePropertyId) roomsQuery = roomsQuery.eq('property_id', activePropertyId)
  const { data: rooms } = await roomsQuery
  
  const totalRooms = rooms?.length || 0
  const availableRooms = rooms?.filter(r => r.status === 'clean').length || 0

  // Fetch Recent Activity (last 5 reservations)
  let recentResQuery = supabase
    .from('reservations')
    .select(`
      id,
      check_in_date,
      check_out_date,
      status,
      guests ( first_name, last_name ),
      rooms ( room_number )
    `)
  if (activePropertyId) recentResQuery = recentResQuery.eq('property_id', activePropertyId)
  recentResQuery = recentResQuery.order('created_at', { ascending: false }).limit(5)

  const { data: recentReservations } = await recentResQuery

  // Phase 8: Key Performance Indicators (KPIs)
  const occupancyRate = totalRooms > 0 ? ((totalRooms - availableRooms) / totalRooms) * 100 : 0
  const adr = (totalRooms - availableRooms) > 0 ? (resRevenue / (totalRooms - availableRooms)) : 0
  const revPar = totalRooms > 0 ? (resRevenue / totalRooms) : 0

  // Mock data for charts (Last 7 days)
  const generateChartData = () => {
    const data = []
    const todayDate = new Date()
    for (let i = 6; i >= 0; i--) {
      const d = new Date(todayDate)
      d.setDate(d.getDate() - i)
      data.push({
        date: d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        roomRevenue: Math.floor(Math.random() * 5000) + 1000,
        otherRevenue: Math.floor(Math.random() * 2000) + 500,
        rate: Math.floor(Math.random() * 60) + 40
      })
    }
    return data
  }
  const chartData = generateChartData()

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-white">Analytics Overview</h1>
        <p className="text-zinc-400">Key performance indicators and financial reporting.</p>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Occupancy Rate */}
        <Card className="border-zinc-800 bg-zinc-900/80 text-zinc-100 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-300">Occupancy Rate</CardTitle>
            <Percent className="h-4 w-4 text-zinc-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{occupancyRate.toFixed(1)}%</div>
            <p className="text-xs text-zinc-500 mt-1">{totalRooms - availableRooms} of {totalRooms} rooms occupied</p>
          </CardContent>
        </Card>
        
        {/* ADR */}
        <Card className="border-zinc-800 bg-zinc-900/80 text-zinc-100 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-300">Average Daily Rate (ADR)</CardTitle>
            <DollarSign className="h-4 w-4 text-zinc-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(adr)}
            </div>
            <p className="text-xs text-zinc-500 mt-1">Per occupied room</p>
          </CardContent>
        </Card>

        {/* RevPAR */}
        <Card className="border-zinc-800 bg-zinc-900/80 text-zinc-100 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-300">RevPAR</CardTitle>
            <TrendingUp className="h-4 w-4 text-zinc-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
               {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(revPar)}
            </div>
            <p className="text-xs text-zinc-500 mt-1">Revenue per available room</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
        <Card className="border-zinc-800 bg-zinc-900 shadow-sm overflow-hidden">
          <CardHeader className="border-b border-zinc-800 bg-zinc-900/50">
            <CardTitle className="text-lg font-medium text-white">Revenue Trend (Last 7 Days)</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <RevenueChart data={chartData} />
          </CardContent>
        </Card>

        <Card className="border-zinc-800 bg-zinc-900 shadow-sm overflow-hidden">
          <CardHeader className="border-b border-zinc-800 bg-zinc-900/50">
            <CardTitle className="text-lg font-medium text-white">Upcoming Occupancy Forecast</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <OccupancyChart data={chartData} />
          </CardContent>
        </Card>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-zinc-800 bg-zinc-900/50">
          <h3 className="text-lg font-medium text-white">Recent Activity</h3>
        </div>
        <Table>
          <TableHeader>
            <TableRow className="border-zinc-800 hover:bg-transparent bg-zinc-950/50">
              <TableHead className="text-zinc-400">Guest</TableHead>
              <TableHead className="text-zinc-400">Room</TableHead>
              <TableHead className="text-zinc-400">Dates</TableHead>
              <TableHead className="text-zinc-400">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!recentReservations?.length ? (
              <TableRow className="border-zinc-800 hover:bg-transparent">
                <TableCell colSpan={4} className="h-24 text-center text-zinc-500">
                  No recent bookings.
                </TableCell>
              </TableRow>
            ) : (
              recentReservations.map((res: any) => (
                <TableRow key={res.id} className="border-zinc-800 hover:bg-zinc-800/50">
                  <TableCell className="font-medium text-zinc-100">
                    {res.guests?.first_name} {res.guests?.last_name}
                  </TableCell>
                  <TableCell className="text-zinc-300">
                    {res.rooms?.room_number || 'Unassigned'}
                  </TableCell>
                  <TableCell className="text-zinc-400 text-sm">
                    {new Date(res.check_in_date).toLocaleDateString()} &rarr; {new Date(res.check_out_date).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold
                      ${res.status === 'confirmed' ? 'bg-blue-500/10 text-blue-500' : 
                        res.status === 'checked_in' ? 'bg-green-500/10 text-green-500' : 
                        res.status === 'checked_out' ? 'bg-zinc-500/10 text-zinc-400' :
                        'bg-red-500/10 text-red-500'}`}
                    >
                      {res.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
