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
import { addProperty, addRoomType, generateApiKey, revokeApiKey } from './actions'
import { Key } from 'lucide-react'

export default async function SettingsPage(props: { searchParams?: Promise<{ [key: string]: string | string[] | undefined }> }) {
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

  const role = userData?.role
  if (!['super_admin', 'hotel_owner', 'manager'].includes(role)) {
    redirect('/dashboard?error=Unauthorized')
  }

  if (!userData?.tenant_id) {
    throw new Error('User tenant not found')
  }

  const tenantId = userData.tenant_id

  // Fetch existing properties
  const { data: properties, error: propertiesError } = await supabase
    .from('properties')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('created_at', { ascending: false })

  // Fetch existing room types, joined with property name
  const { data: roomTypes, error: roomTypesError } = await supabase
    .from('room_types')
    .select(`
      *,
      properties ( name )
    `)
    .eq('tenant_id', tenantId)
    .order('created_at', { ascending: false })

  // Fetch API Keys
  const { data: apiKeys, error: apiKeysError } = await supabase
    .from('api_keys')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-10 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground mb-4">Settings</h1>
        
        {/* Settings Navigation Tabs */}
        <div className="flex items-center space-x-4 border-b border-zinc-800 pb-2">
          <a href="/dashboard/settings" className="text-sm font-medium text-white border-b-2 border-white pb-2">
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
          <a href="/dashboard/settings/pos" className="text-sm font-medium text-zinc-400 hover:text-white pb-2 transition-colors">
            POS & Outlets
          </a>
          <a href="#api-keys" className="text-sm font-medium text-zinc-400 hover:text-white pb-2 transition-colors flex items-center gap-1">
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

      {/* Properties Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white">Properties</h2>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden shadow-sm">
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-800 hover:bg-transparent bg-zinc-950/50">
                <TableHead className="text-zinc-400">Name</TableHead>
                <TableHead className="text-zinc-400">Address</TableHead>
                <TableHead className="text-zinc-400">Currency</TableHead>
                <TableHead className="text-zinc-400 text-right">Star Rating</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {propertiesError || !properties?.length ? (
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableCell colSpan={4} className="h-24 text-center text-zinc-500">
                    No properties found. Add one below to get started.
                  </TableCell>
                </TableRow>
              ) : (
                properties.map((property: any) => (
                  <TableRow key={property.id} className="border-zinc-800 hover:bg-zinc-800/50">
                    <TableCell className="font-medium text-zinc-100">{property.name}</TableCell>
                    <TableCell className="text-zinc-300">{property.address || 'N/A'}</TableCell>
                    <TableCell className="text-zinc-300 uppercase">{property.currency}</TableCell>
                    <TableCell className="text-right text-zinc-300">{property.star_rating} ⭐</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* Add Property Form */}
          <div className="p-6 bg-zinc-950/50 border-t border-zinc-800">
            <h4 className="text-sm font-medium text-zinc-300 mb-4">Add New Property</h4>
            <form action={addProperty} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-medium text-zinc-400" htmlFor="name">Property Name</label>
                <Input id="name" name="name" placeholder="e.g. Hotelia Downtown" required className="bg-zinc-900 border-zinc-700 text-white" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-medium text-zinc-400" htmlFor="address">Address</label>
                <Input id="address" name="address" placeholder="123 Main St, City, Country" required className="bg-zinc-900 border-zinc-700 text-white" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400" htmlFor="currency">Currency</label>
                <select id="currency" name="currency" required className="flex h-9 w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1 text-sm text-white shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300">
                  <option value="usd">USD</option>
                  <option value="ngn">NGN</option>
                  <option value="eur">EUR</option>
                  <option value="gbp">GBP</option>
                  <option value="aud">AUD</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400" htmlFor="star_rating">Stars</label>
                <Input id="star_rating" name="star_rating" type="number" min="1" max="5" defaultValue="4" required className="bg-zinc-900 border-zinc-700 text-white" />
              </div>
              <div className="md:col-span-4 flex justify-end">
                <Button type="submit" className="bg-zinc-100 text-zinc-900 hover:bg-zinc-300">Add Property</Button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Room Types Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white">Room Types</h2>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden shadow-sm">
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-800 hover:bg-transparent bg-zinc-950/50">
                <TableHead className="text-zinc-400">Name</TableHead>
                <TableHead className="text-zinc-400">Property</TableHead>
                <TableHead className="text-zinc-400">Capacity</TableHead>
                <TableHead className="text-zinc-400 text-right">Base Price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {roomTypesError || !roomTypes?.length ? (
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableCell colSpan={4} className="h-24 text-center text-zinc-500">
                    No room types found. Add one below to get started.
                  </TableCell>
                </TableRow>
              ) : (
                roomTypes.map((rt: any) => (
                  <TableRow key={rt.id} className="border-zinc-800 hover:bg-zinc-800/50">
                    <TableCell className="font-medium text-zinc-100">{rt.name}</TableCell>
                    <TableCell className="text-zinc-300">{rt.properties?.name}</TableCell>
                    <TableCell className="text-zinc-300">{rt.capacity} Persons</TableCell>
                    <TableCell className="text-right text-zinc-300">${Number(rt.base_price).toFixed(2)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* Add Room Type Form */}
          <div className="p-6 bg-zinc-950/50 border-t border-zinc-800">
            <h4 className="text-sm font-medium text-zinc-300 mb-4">Add New Room Type</h4>
            <form action={addRoomType} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-medium text-zinc-400" htmlFor="property_id">Property</label>
                <select id="property_id" name="property_id" required className="flex h-9 w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1 text-sm text-white shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300">
                  <option value="">Select a property</option>
                  {properties?.map((prop: any) => (
                    <option key={prop.id} value={prop.id}>{prop.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-medium text-zinc-400" htmlFor="rt_name">Type Name</label>
                <Input id="rt_name" name="name" placeholder="e.g. Deluxe King" required className="bg-zinc-900 border-zinc-700 text-white" />
              </div>
              <div className="space-y-2 md:col-span-4">
                <label className="text-xs font-medium text-zinc-400" htmlFor="description">Description</label>
                <Input id="description" name="description" placeholder="Short description of the room" required className="bg-zinc-900 border-zinc-700 text-white" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400" htmlFor="base_price">Base Price ($)</label>
                <Input id="base_price" name="base_price" type="number" step="0.01" min="0" required className="bg-zinc-900 border-zinc-700 text-white" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400" htmlFor="capacity">Capacity (Persons)</label>
                <Input id="capacity" name="capacity" type="number" min="1" max="10" required className="bg-zinc-900 border-zinc-700 text-white" />
              </div>
              <div className="md:col-span-2 flex justify-end">
                <Button type="submit" className="bg-zinc-100 text-zinc-900 hover:bg-zinc-300">Add Room Type</Button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* API Keys Section */}
      <div id="api-keys" className="space-y-6 scroll-mt-20">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">Channel Manager API Keys</h2>
            <p className="text-sm text-zinc-400">Generate secure keys for integrations like SiteMinder or Expedia.</p>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden shadow-sm">
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-800 hover:bg-transparent bg-zinc-950/50">
                <TableHead className="text-zinc-400">Name</TableHead>
                <TableHead className="text-zinc-400">Preview</TableHead>
                <TableHead className="text-zinc-400">Created</TableHead>
                <TableHead className="text-zinc-400">Last Used</TableHead>
                <TableHead className="text-zinc-400 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {apiKeysError || !apiKeys?.length ? (
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableCell colSpan={5} className="h-24 text-center text-zinc-500">
                    No API keys generated. Create one below.
                  </TableCell>
                </TableRow>
              ) : (
                apiKeys.map((key: any) => (
                  <TableRow key={key.id} className="border-zinc-800 hover:bg-zinc-800/50">
                    <TableCell className="font-medium text-zinc-100">{key.name}</TableCell>
                    <TableCell className="text-zinc-300 font-mono">{key.preview}</TableCell>
                    <TableCell className="text-zinc-400">
                      {new Date(key.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-zinc-400">
                      {key.last_used_at ? new Date(key.last_used_at).toLocaleDateString() : 'Never'}
                    </TableCell>
                    <TableCell className="text-right">
                      <form action={revokeApiKey}>
                        <input type="hidden" name="id" value={key.id} />
                        <Button type="submit" variant="ghost" size="sm" className="text-red-500 hover:text-red-400 hover:bg-red-500/10">
                          Revoke
                        </Button>
                      </form>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* Add API Key Form */}
          <div className="p-6 bg-zinc-950/50 border-t border-zinc-800">
            <h4 className="text-sm font-medium text-zinc-300 mb-4">Generate New Key</h4>
            <form action={generateApiKey} className="flex gap-4 items-end">
              <div className="space-y-2 flex-1">
                <label className="text-xs font-medium text-zinc-400" htmlFor="key_name">Integration Name</label>
                <Input id="key_name" name="name" placeholder="e.g. SiteMinder, Expedia" required className="bg-zinc-900 border-zinc-700 text-white" />
              </div>
              <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90 whitespace-nowrap">
                Generate Key
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
