import { createGuest } from '../../actions'
import Link from 'next/link'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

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
              <Input
                id="first_name"
                name="first_name"
                required
                className="bg-zinc-800/50 border-zinc-700 text-white"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none text-zinc-300" htmlFor="last_name">
                Last Name
              </label>
              <Input
                id="last_name"
                name="last_name"
                required
                className="bg-zinc-800/50 border-zinc-700 text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none text-zinc-300" htmlFor="email">
                Email Address
              </label>
              <Input
                id="email"
                name="email"
                type="email"
                className="bg-zinc-800/50 border-zinc-700 text-white"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none text-zinc-300" htmlFor="phone">
                Phone Number
              </label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                className="bg-zinc-800/50 border-zinc-700 text-white"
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
            <Button type="submit" size="lg">
              Save Guest
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
