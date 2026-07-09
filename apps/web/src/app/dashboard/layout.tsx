import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import { signout } from '@/app/login/actions'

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

  return (
    <div className="flex h-screen bg-zinc-950 text-white">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 border-r border-zinc-800 bg-zinc-900 flex flex-col">
        <div className="flex h-16 items-center px-6 border-b border-zinc-800">
          <span className="text-xl font-bold tracking-tight">Hotelia</span>
        </div>
        <nav className="flex-1 space-y-1 px-4 py-6">
          <Link href="/dashboard" className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-zinc-800 text-zinc-300">
            Overview
          </Link>
          <Link href="/dashboard/reservations" className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-zinc-800 text-zinc-300">
            Reservations
          </Link>
          <Link href="/dashboard/rooms" className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-zinc-800 text-zinc-300">
            Rooms
          </Link>
          <Link href="/dashboard/guests" className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-zinc-800 text-zinc-300">
            Guests
          </Link>
          <Link href="/dashboard/calendar" className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-zinc-800 text-zinc-300">
            Calendar
          </Link>
          <Link href="/dashboard/housekeeping" className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-zinc-800 text-zinc-300">
            Housekeeping
          </Link>
          <Link href="/dashboard/billing" className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-zinc-800 text-zinc-300">
            Billing
          </Link>
          <Link href="/dashboard/profile" className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-zinc-800 text-zinc-300">
            Profile
          </Link>
        </nav>
        <div className="border-t border-zinc-800 p-4">
          <div className="text-sm font-medium text-zinc-300 break-all">{user.email}</div>
          <form action={signout}>
            <button className="mt-2 text-sm text-zinc-500 hover:text-white transition-colors">
              Sign out
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-zinc-950">
        <div className="h-full px-8 py-6">
          {children}
        </div>
      </main>
    </div>
  )
}
