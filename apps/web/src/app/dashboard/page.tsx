export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-white">Overview</h1>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-100 shadow">
          <div className="p-6 flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium">Total Revenue</h3>
          </div>
          <div className="p-6 pt-0">
            <div className="text-2xl font-bold">$45,231.89</div>
            <p className="text-xs text-zinc-500">+20.1% from last month</p>
          </div>
        </div>
        
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-100 shadow">
          <div className="p-6 flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium">Occupancy Rate</h3>
          </div>
          <div className="p-6 pt-0">
            <div className="text-2xl font-bold">82%</div>
            <p className="text-xs text-zinc-500">+4% from last week</p>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-100 shadow">
          <div className="p-6 flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium">Available Rooms</h3>
          </div>
          <div className="p-6 pt-0">
            <div className="text-2xl font-bold">14</div>
            <p className="text-xs text-zinc-500">Out of 120 total rooms</p>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-100 shadow">
          <div className="p-6 flex flex-row items-center justify-between space-y-0 pb-2">
            <h3 className="tracking-tight text-sm font-medium">Active Guests</h3>
          </div>
          <div className="p-6 pt-0">
            <div className="text-2xl font-bold">186</div>
            <p className="text-xs text-zinc-500">+19 since yesterday</p>
          </div>
        </div>
      </div>
    </div>
  )
}
