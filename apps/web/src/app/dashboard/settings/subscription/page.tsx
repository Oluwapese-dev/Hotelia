import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { CheckCircle2, CreditCard, ExternalLink, Zap } from "lucide-react"

export default async function SubscriptionSettingsPage() {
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
    redirect('/dashboard/settings?error=Only Hotel Owners can view subscription settings')
  }

  if (!userData?.tenant_id) {
    throw new Error('User tenant not found')
  }

  const { data: tenant } = await supabase
    .from('tenants')
    .select('*')
    .eq('id', userData.tenant_id)
    .single()

  const isSubscribed = tenant?.subscription_status === 'active'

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
          <a href="/dashboard/settings/taxes" className="text-sm font-medium text-zinc-400 hover:text-white pb-2 transition-colors">
            Taxes & Fees
          </a>
          <a href="/dashboard/settings/subscription" className="text-sm font-medium text-white border-b-2 border-white pb-2">
            Subscription
          </a>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-8 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-white">Current Plan</h2>
            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              isSubscribed ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'
            }`}>
              {isSubscribed ? 'ACTIVE' : 'TRIAL'}
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-sm text-zinc-400">Workspace</p>
              <p className="text-lg font-medium text-white">{tenant?.name}</p>
            </div>

            <div>
              <p className="text-sm text-zinc-400 mb-2">Included Features</p>
              <ul className="space-y-2">
                <li className="flex items-center text-sm text-zinc-300">
                  <CheckCircle2 className="h-4 w-4 mr-2 text-green-500" /> Unlimited Properties
                </li>
                <li className="flex items-center text-sm text-zinc-300">
                  <CheckCircle2 className="h-4 w-4 mr-2 text-green-500" /> Unlimited Staff Accounts
                </li>
                <li className="flex items-center text-sm text-zinc-300">
                  <CheckCircle2 className="h-4 w-4 mr-2 text-green-500" /> Visual Tape Chart
                </li>
                <li className="flex items-center text-sm text-zinc-300">
                  <CheckCircle2 className="h-4 w-4 mr-2 text-green-500" /> Priority Support
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-8 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white flex items-center mb-2">
              <CreditCard className="mr-2 h-5 w-5 text-zinc-400" /> Billing Management
            </h2>
            <p className="text-sm text-zinc-400 mb-6">
              Manage your payment methods, view invoices, and upgrade or downgrade your SaaS subscription through our secure billing portal.
            </p>
          </div>

          <div className="bg-zinc-950/50 p-4 rounded-lg border border-zinc-800 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-white">Hotelia Pro</p>
              <p className="text-xs text-zinc-500">$99.00 / month</p>
            </div>
            <Button variant="outline" className="border-primary/50 text-primary hover:bg-primary hover:text-primary-foreground">
              <Zap className="mr-2 h-4 w-4" /> Manage Billing
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
