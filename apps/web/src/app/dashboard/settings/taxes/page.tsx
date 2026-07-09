import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle, CheckCircle2 } from "lucide-react"
import { updateTaxRate } from '../actions'

export default async function TaxesSettingsPage(props: { searchParams?: Promise<{ [key: string]: string | string[] | undefined }> }) {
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
  if (!['super_admin', 'hotel_owner'].includes(role || '')) {
    redirect('/dashboard/settings?error=Only Hotel Owners can view tax settings')
  }

  if (!userData?.tenant_id) {
    throw new Error('User tenant not found')
  }

  const { data: tenant } = await supabase
    .from('tenants')
    .select('*')
    .eq('id', userData.tenant_id)
    .single()

  return (
    <div className="space-y-10 max-w-6xl mx-auto">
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
          <a href="/dashboard/settings/taxes" className="text-sm font-medium text-white border-b-2 border-white pb-2">
            Taxes & Fees
          </a>
          <a href="/dashboard/settings/subscription" className="text-sm font-medium text-zinc-400 hover:text-white pb-2 transition-colors">
            Subscription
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

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-8 shadow-sm">
          <h2 className="text-xl font-semibold text-white mb-2">Occupancy & City Taxes</h2>
          <p className="text-sm text-zinc-400 mb-6">
            Set the global tax rate percentage that will be automatically applied to the base room rate for all reservations.
          </p>

          <form action={updateTaxRate} className="space-y-4">
            <div className="space-y-2 relative">
              <label className="text-sm font-medium text-zinc-300">Global Tax Rate (%)</label>
              <div className="relative">
                <Input 
                  name="tax_rate" 
                  type="number"
                  step="0.01"
                  min="0"
                  defaultValue={tenant?.tax_rate || 0} 
                  required 
                  className="bg-zinc-950 border-zinc-800 pr-8"
                />
                <span className="absolute right-3 top-2 text-zinc-500">%</span>
              </div>
            </div>
            <Button type="submit" className="w-full">Save Tax Configuration</Button>
          </form>
        </div>
      </div>
    </div>
  )
}
