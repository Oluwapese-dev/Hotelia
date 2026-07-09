import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import { signout } from '@/app/login/actions'
import { Menu } from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet"
import { ThemeToggle } from '@/components/theme-toggle'
import { SidebarNav } from '@/components/sidebar-nav'
import { cookies } from 'next/headers'
import { PropertySwitcher } from '@/components/dashboard/property-switcher'

// Force Next.js cache bust to resolve hydration error
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: userData } = await supabase
    .from('users')
    .select('role, tenant_id')
    .eq('id', user.id)
    .single()

  const role = userData?.role || 'receptionist'

  let brandName = 'Hotelia'
  let properties: any[] = []
  if (userData?.tenant_id) {
    const { data: tenant } = await supabase
      .from('tenants')
      .select('name')
      .eq('id', userData.tenant_id)
      .single()
    if (tenant?.name) {
      brandName = tenant.name
    }

    const { data: props } = await supabase
      .from('properties')
      .select('id, name')
      .eq('tenant_id', userData.tenant_id)
      .order('name', { ascending: true })
    
    properties = props || []
  }

  const cookieStore = await cookies()
  const activePropertyId = cookieStore.get('active_property_id')?.value

  return (
    <div className="flex h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-shrink-0 border-r border-sidebar-border bg-sidebar flex-col">
        <div className="flex flex-col gap-3 py-4 px-4 border-b border-sidebar-border">
          <span className="text-xl font-bold tracking-tight text-primary truncate px-2" title={brandName}>{brandName}</span>
          <PropertySwitcher properties={properties} activePropertyId={activePropertyId} />
        </div>
        <nav className="flex-1 space-y-1 px-4 py-6">
          <SidebarNav role={role} />
        </nav>
        <div className="border-t border-sidebar-border p-4 bg-sidebar">
          <div className="flex items-center justify-between">
            <div className="text-sm font-medium text-sidebar-foreground truncate">{user.email}</div>
            <ThemeToggle />
          </div>
          <form action={signout}>
            <button className="mt-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
              Sign out
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-background">
        {/* Mobile Header */}
        <header className="md:hidden flex h-16 items-center justify-between px-4 border-b border-border bg-card">
          <span className="text-xl font-bold tracking-tight text-primary">Hotelia</span>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Sheet>
              <SheetTrigger render={<button type="button" className="p-2 text-muted-foreground hover:text-foreground cursor-pointer inline-flex items-center justify-center" />}>
                <Menu className="h-6 w-6" />
                <span className="sr-only">Open menu</span>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0 bg-sidebar border-sidebar-border">
                <div className="flex flex-col gap-3 font-semibold px-4 border-b border-sidebar-border py-4">
                  <span className="text-xl tracking-tight text-primary truncate" title={brandName}>{brandName}</span>
                  <PropertySwitcher properties={properties} activePropertyId={activePropertyId} />
                </div>
                <div className="flex flex-col h-[calc(100vh-8rem)]">
                  <nav className="flex-1 space-y-1 px-4 py-6 overflow-y-auto">
                    <SidebarNav role={role} />
                  </nav>
                  <div className="border-t border-sidebar-border p-4 bg-sidebar">
                    <div className="text-sm font-medium text-sidebar-foreground truncate">{user.email}</div>
                    <form action={signout}>
                      <button className="mt-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                        Sign out
                      </button>
                    </form>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </header>

        {/* Scrollable Main Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="h-full px-4 md:px-8 py-6 max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
