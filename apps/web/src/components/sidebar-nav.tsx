'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { usePathname } from 'next/navigation'

function NavGroup({ title, children, defaultOpen = false }: { title: string, children: React.ReactNode, defaultOpen?: boolean }) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return (
    <div className="mb-2">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between px-3 py-2 mt-2 text-xs font-semibold text-zinc-500 uppercase tracking-wider hover:bg-zinc-800/50 hover:text-zinc-300 rounded-md transition-colors"
      >
        {title}
        {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
      </button>
      {isOpen && (
        <div className="mt-1 space-y-1 pl-2">
          {children}
        </div>
      )}
    </div>
  )
}

export function SidebarNav({ role }: { role: string }) {
  const pathname = usePathname()
  const isManagerOrAbove = ['super_admin', 'hotel_owner', 'manager'].includes(role)
  const isOwnerOrAdmin = ['super_admin', 'hotel_owner'].includes(role)
  const isReceptionistOrAbove = ['super_admin', 'hotel_owner', 'manager', 'receptionist'].includes(role)

  const isActive = (path: string) => pathname?.startsWith(path)

  const LinkItem = ({ href, label }: { href: string, label: string }) => (
    <Link 
      href={href} 
      className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
        isActive(href) 
          ? 'bg-indigo-600/10 text-indigo-400' 
          : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100'
      }`}
    >
      {label}
    </Link>
  )

  return (
    <div className="flex flex-col gap-1 pr-2">
      <LinkItem href="/dashboard" label="Overview" />

      {isReceptionistOrAbove && (
        <NavGroup title="Front Desk">
          <LinkItem href="/dashboard/reservations" label="Reservations" />
          <LinkItem href="/dashboard/calendar" label="Calendar" />
          <LinkItem href="/dashboard/guests" label="Guests" />
          <LinkItem href="/dashboard/rooms" label="Rooms" />
          <LinkItem href="/dashboard/pos" label="POS / Outlets" />
          <LinkItem href="/dashboard/billing" label="Billing" />
        </NavGroup>
      )}

      <NavGroup title="Operations">
        <LinkItem href="/dashboard/housekeeping" label="Housekeeping" />
        {isReceptionistOrAbove && (
          <LinkItem href="/dashboard/maintenance" label="Maintenance" />
        )}
      </NavGroup>

      {isManagerOrAbove && (
        <NavGroup title="Management">
          <LinkItem href="/dashboard/crm" label="Guest CRM" />
          <LinkItem href="/dashboard/reports" label="Reports" />
          <LinkItem href="/dashboard/night-audit" label="Night Audit" />
          <LinkItem href="/dashboard/yield-management" label="Yield Management" />
          <LinkItem href="/dashboard/staff" label="Staff" />
          <LinkItem href="/dashboard/settings" label="Settings" />
        </NavGroup>
      )}

      <NavGroup title="Account" defaultOpen={false}>
        {isOwnerOrAdmin && (
          <LinkItem href="/dashboard/audit" label="Audit Logs" />
        )}
        <LinkItem href="/dashboard/profile" label="Profile" />
      </NavGroup>
    </div>
  )
}
