import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default function DashboardPage() {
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
            <div className="text-2xl font-bold text-white">$45,231.89</div>
            <p className="text-xs text-zinc-500 mt-1">+20.1% from last month</p>
          </CardContent>
        </Card>
        
        <Card className="border-zinc-800 bg-zinc-900/50 text-zinc-100 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-300">Occupancy Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">82%</div>
            <p className="text-xs text-zinc-500 mt-1">+4% from last week</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-800 bg-zinc-900/50 text-zinc-100 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-300">Available Rooms</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">14</div>
            <p className="text-xs text-zinc-500 mt-1">Out of 120 total rooms</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-800 bg-zinc-900/50 text-zinc-100 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-zinc-300">Active Guests</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">186</div>
            <p className="text-xs text-zinc-500 mt-1">+19 since yesterday</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
