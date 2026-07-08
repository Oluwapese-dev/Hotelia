import { createGuest } from '../../actions'
import Link from 'next/link'

export default function NewGuestPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-white">Add New Guest</h1>
        <Link href="/dashboard/guests" className="text-sm font-medium text-zinc-400 hover:text-white transition-colors">
          Cancel
        </Link>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 shadow-sm">
        <form action={createGuest} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none text-zinc-300" htmlFor="first_name">
                First Name
              </label>
              <input
                id="first_name"
                name="first_name"
                required
                className="flex h-9 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-1 text-sm text-white shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none text-zinc-300" htmlFor="last_name">
                Last Name
              </label>
              <input
                id="last_name"
                name="last_name"
                required
                className="flex h-9 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-1 text-sm text-white shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none text-zinc-300" htmlFor="email">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                className="flex h-9 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-1 text-sm text-white shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none text-zinc-300" htmlFor="phone">
                Phone Number
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                className="flex h-9 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-1 text-sm text-white shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300"
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="vip_status"
              name="vip_status"
              className="h-4 w-4 rounded border-zinc-700 bg-zinc-800 text-white focus:ring-zinc-500 focus:ring-offset-zinc-900"
            />
            <label htmlFor="vip_status" className="text-sm font-medium leading-none text-zinc-300">
              Mark as VIP Guest
            </label>
          </div>

          <div className="flex justify-end pt-4">
            <button
              type="submit"
              className="inline-flex h-9 items-center justify-center rounded-md bg-white px-8 py-2 text-sm font-medium text-zinc-900 shadow transition-colors hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950"
            >
              Save Guest
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
