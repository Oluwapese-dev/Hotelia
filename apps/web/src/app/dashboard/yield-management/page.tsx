import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle, CheckCircle2, TrendingUp, Trash2 } from "lucide-react"
import { addRateAdjustment, deleteRateAdjustment } from './actions'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export default async function YieldManagementPage(props: { searchParams?: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const searchParams = await props.searchParams
  const error = searchParams?.error as string | undefined
  const message = searchParams?.message as string | undefined

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get tenant's room types and their base prices
  const { data: userData } = await supabase
    .from('users')
    .select('tenant_id, role')
    .eq('id', user.id)
    .single()

  if (!['super_admin', 'hotel_owner', 'manager'].includes(userData?.role || '')) {
    redirect('/dashboard?error=Unauthorized')
  }

  const { data: properties } = await supabase
    .from('properties')
    .select('id')
    .eq('tenant_id', userData?.tenant_id)
    .limit(1)
    .single()

  const { data: roomTypes } = await supabase
    .from('room_types')
    .select('id, name, base_price')
    .eq('property_id', properties?.id || '')
    .order('name')

  // Get current active or future rules
  const today = new Date().toISOString().split('T')[0]
  const { data: rules } = await supabase
    .from('rate_adjustments')
    .select(`
      id,
      name,
      start_date,
      end_date,
      modifier_percentage,
      room_types ( name )
    `)
    .eq('tenant_id', userData?.tenant_id)
    .gte('end_date', today)
    .order('start_date')

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center">
          <TrendingUp className="mr-3 h-8 w-8 text-green-400" />
          Yield Management & Dynamic Pricing
        </h1>
        <p className="text-zinc-400 mt-1">Set seasonal rate adjustments and occupancy-based dynamic pricing rules.</p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {message && (
        <Alert className="border-green-500 text-green-500 bg-green-500/10">
          <CheckCircle2 className="h-4 w-4" />
          <AlertTitle>Success</AlertTitle>
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 md:grid-cols-3">
        {/* Create Rule Form */}
        <div className="md:col-span-1">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 shadow-sm sticky top-6">
            <h2 className="text-xl font-semibold text-white mb-6">New Pricing Rule</h2>

            <form action={addRateAdjustment} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Rule Name</label>
                <Input 
                  name="name" 
                  placeholder="e.g. Summer Peak Season"
                  required 
                  className="bg-zinc-950 border-zinc-800"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Room Type</label>
                <select 
                  name="room_type_id" 
                  required
                  className="flex h-10 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-50 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="">-- Select Room Type --</option>
                  {roomTypes?.map((rt: any) => (
                    <option key={rt.id} value={rt.id}>
                      {rt.name} (Base: ${rt.base_price})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-300">Start Date</label>
                  <Input 
                    type="date"
                    name="start_date" 
                    required 
                    className="bg-zinc-950 border-zinc-800"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-300">End Date</label>
                  <Input 
                    type="date"
                    name="end_date" 
                    required 
                    className="bg-zinc-950 border-zinc-800"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Price Modifier (%)</label>
                <div className="flex items-center gap-2">
                  <Input 
                    name="modifier_percentage" 
                    type="number" 
                    step="0.01" 
                    placeholder="15.00"
                    required 
                    className="bg-zinc-950 border-zinc-800"
                  />
                  <span className="text-zinc-500 text-sm">%</span>
                </div>
                <p className="text-xs text-zinc-500">Use positive (15) to increase rate, negative (-10) to discount.</p>
              </div>

              <Button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white mt-4">
                Save Rule
              </Button>
            </form>
          </div>
        </div>

        {/* Active Rules */}
        <div className="md:col-span-2 space-y-6">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-zinc-800 bg-zinc-950/50">
              <h2 className="font-semibold text-white">Active & Upcoming Rules</h2>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableHead className="text-zinc-400">Rule Name</TableHead>
                  <TableHead className="text-zinc-400">Room Type</TableHead>
                  <TableHead className="text-zinc-400">Date Range</TableHead>
                  <TableHead className="text-zinc-400 text-right">Modifier</TableHead>
                  <TableHead className="text-zinc-400 w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!rules?.length ? (
                  <TableRow className="border-zinc-800 hover:bg-transparent">
                    <TableCell colSpan={5} className="h-24 text-center text-zinc-500">
                      No active pricing rules. Rates are at base price.
                    </TableCell>
                  </TableRow>
                ) : (
                  rules.map((rule: any) => {
                    const isPositive = Number(rule.modifier_percentage) > 0
                    return (
                      <TableRow key={rule.id} className="border-zinc-800 hover:bg-zinc-800/50">
                        <TableCell className="font-medium text-white">{rule.name}</TableCell>
                        <TableCell className="text-zinc-300">{rule.room_types?.name}</TableCell>
                        <TableCell className="text-zinc-400 text-sm">
                          {new Date(rule.start_date).toLocaleDateString()} - {new Date(rule.end_date).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${isPositive ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                            {isPositive ? '+' : ''}{rule.modifier_percentage}%
                          </span>
                        </TableCell>
                        <TableCell>
                          <form action={deleteRateAdjustment}>
                            <input type="hidden" name="id" value={rule.id} />
                            <Button type="submit" variant="ghost" size="icon" className="text-zinc-500 hover:text-red-400 hover:bg-red-400/10">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </form>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  )
}
