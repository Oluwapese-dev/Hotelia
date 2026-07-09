import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle, CheckCircle2 } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { addOutlet, addPosItem } from './actions'
import { Key } from 'lucide-react'

export default async function POSSettingsPage(props: { searchParams?: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const searchParams = await props.searchParams
  const error = searchParams?.error as string | undefined
  const message = searchParams?.message as string | undefined

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: userData } = await supabase
    .from('users')
    .select('tenant_id, role')
    .eq('id', user.id)
    .single()

  if (!['super_admin', 'hotel_owner', 'manager'].includes(userData?.role)) {
    redirect('/dashboard?error=Unauthorized')
  }

  const tenantId = userData?.tenant_id

  const { data: outlets } = await supabase
    .from('pos_outlets')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('name')

  const { data: items } = await supabase
    .from('pos_items')
    .select('*, pos_outlets(name)')
    .eq('tenant_id', tenantId)
    .order('category')

  return (
    <div className="space-y-10 max-w-6xl mx-auto pb-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground mb-4">Settings</h1>
        
        {/* Settings Navigation Tabs */}
        <div className="flex items-center space-x-4 border-b border-zinc-800 pb-2">
          <a href="/dashboard/settings" className="text-sm font-medium text-zinc-400 hover:text-white pb-2 transition-colors">
            General
          </a>
          <a href="/dashboard/settings/branding" className="text-sm font-medium text-zinc-400 hover:text-white pb-2 transition-colors">
            Branding
          </a>
          <a href="/dashboard/settings/taxes" className="text-sm font-medium text-zinc-400 hover:text-white pb-2 transition-colors">
            Taxes & Fees
          </a>
          <a href="/dashboard/settings/subscription" className="text-sm font-medium text-zinc-400 hover:text-white pb-2 transition-colors">
            Subscription
          </a>
          <a href="/dashboard/settings/pos" className="text-sm font-medium text-white border-b-2 border-white pb-2">
            POS & Outlets
          </a>
          <a href="/dashboard/settings#api-keys" className="text-sm font-medium text-zinc-400 hover:text-white pb-2 transition-colors flex items-center gap-1">
            <Key className="w-4 h-4" />
            API Keys
          </a>
        </div>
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

      <div className="space-y-6">
        <h2 className="text-xl font-semibold text-white">Outlets</h2>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden shadow-sm">
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-800 bg-zinc-950/50 hover:bg-transparent">
                <TableHead className="text-zinc-400">Name</TableHead>
                <TableHead className="text-zinc-400">Type</TableHead>
                <TableHead className="text-zinc-400">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!outlets?.length ? (
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableCell colSpan={3} className="h-24 text-center text-zinc-500">
                    No outlets configured.
                  </TableCell>
                </TableRow>
              ) : (
                outlets.map((outlet: any) => (
                  <TableRow key={outlet.id} className="border-zinc-800 hover:bg-zinc-800/50">
                    <TableCell className="font-medium text-zinc-100">{outlet.name}</TableCell>
                    <TableCell className="text-zinc-300 capitalize">{outlet.type}</TableCell>
                    <TableCell className="text-zinc-300">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${outlet.status === 'active' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                        {outlet.status}
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          <div className="p-6 bg-zinc-950/50 border-t border-zinc-800">
            <h4 className="text-sm font-medium text-zinc-300 mb-4">Add New Outlet</h4>
            <form action={addOutlet} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400">Outlet Name</label>
                <Input name="name" placeholder="e.g. Lobby Bar" required className="bg-zinc-900 border-zinc-700 text-white" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400">Type</label>
                <select name="type" required className="flex h-9 w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1 text-sm text-white shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300">
                  <option value="restaurant">Restaurant</option>
                  <option value="bar">Bar</option>
                  <option value="spa">Spa</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <Button type="submit" className="w-full bg-zinc-100 text-zinc-900 hover:bg-zinc-300">Add Outlet</Button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-xl font-semibold text-white">Menu & Items</h2>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden shadow-sm">
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-800 bg-zinc-950/50 hover:bg-transparent">
                <TableHead className="text-zinc-400">Item Name</TableHead>
                <TableHead className="text-zinc-400">Outlet</TableHead>
                <TableHead className="text-zinc-400">Category</TableHead>
                <TableHead className="text-zinc-400 text-right">Price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!items?.length ? (
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableCell colSpan={4} className="h-24 text-center text-zinc-500">
                    No items configured.
                  </TableCell>
                </TableRow>
              ) : (
                items.map((item: any) => (
                  <TableRow key={item.id} className="border-zinc-800 hover:bg-zinc-800/50">
                    <TableCell className="font-medium text-zinc-100">{item.name}</TableCell>
                    <TableCell className="text-zinc-300">{item.pos_outlets?.name}</TableCell>
                    <TableCell className="text-zinc-300">{item.category}</TableCell>
                    <TableCell className="text-right text-zinc-300">${Number(item.price).toFixed(2)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          <div className="p-6 bg-zinc-950/50 border-t border-zinc-800">
            <h4 className="text-sm font-medium text-zinc-300 mb-4">Add New Item</h4>
            <form action={addPosItem} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-medium text-zinc-400">Outlet</label>
                <select name="outlet_id" required className="flex h-9 w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1 text-sm text-white shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300">
                  <option value="">Select an outlet</option>
                  {outlets?.map((outlet: any) => (
                    <option key={outlet.id} value={outlet.id}>{outlet.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-medium text-zinc-400">Item Name</label>
                <Input name="name" placeholder="e.g. Signature Cocktail" required className="bg-zinc-900 border-zinc-700 text-white" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400">Category</label>
                <Input name="category" placeholder="e.g. Beverages" required className="bg-zinc-900 border-zinc-700 text-white" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-medium text-zinc-400">Price ($)</label>
                <Input name="price" type="number" step="0.01" min="0" required className="bg-zinc-900 border-zinc-700 text-white" />
              </div>
              <div className="md:col-span-3 flex justify-end">
                <Button type="submit" className="bg-zinc-100 text-zinc-900 hover:bg-zinc-300">Add Item</Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
