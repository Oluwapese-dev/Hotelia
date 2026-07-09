import Link from 'next/link'
import { BedDouble, CalendarSearch } from 'lucide-react'

export default function GuestLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 font-sans selection:bg-indigo-500/30 flex flex-col">
      {/* Public Guest Header */}
      <header className="border-b border-white/10 bg-black/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <div className="bg-indigo-600 text-white p-1.5 rounded-lg">
              <BedDouble className="h-5 w-5" />
            </div>
            <span className="font-bold text-xl tracking-tight text-white">Grand Hotel & Spa</span>
          </Link>
          <nav className="flex items-center gap-6">
            <Link href="/booking" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors flex items-center gap-2">
              <CalendarSearch className="h-4 w-4" />
              New Booking
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-black py-12 text-center text-sm text-zinc-500 mt-20">
        <div className="flex items-center justify-center space-x-2 mb-4">
          <BedDouble className="h-4 w-4" />
          <span className="font-bold tracking-tight text-zinc-300">Grand Hotel & Spa</span>
        </div>
        <p>&copy; {new Date().getFullYear()} All rights reserved. Powered by Hotelia PMS.</p>
      </footer>
    </div>
  )
}
