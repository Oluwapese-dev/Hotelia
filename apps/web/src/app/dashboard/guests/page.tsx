import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle, CheckCircle2, Star } from "lucide-react"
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
import { addGuest } from './actions'

export default async function GuestsPage(props: { searchParams?: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const searchParams = await props.searchParams
  const error = searchParams?.error as string | undefined
  const message = searchParams?.message as string | undefined

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // RBAC check
  const { data: userData } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  const role = userData?.role
  if (role === 'housekeeper') {
    redirect('/dashboard?error=Unauthorized')
  }

  // Fetch guests
  const { data: guests, error: guestsError } = await supabase
    .from('guests')
    .select(`
      id,
      first_name,
      last_name,
      email,
      phone,
      vip_status,
      loyalty_points,
      created_at
    `)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-10 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground mb-6">Guests Directory</h1>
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
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-foreground">All Guests</h2>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden shadow-sm">
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-800 hover:bg-transparent bg-zinc-950/50">
                <TableHead className="text-zinc-400">Name</TableHead>
                <TableHead className="text-zinc-400">Contact</TableHead>
                <TableHead className="text-zinc-400">Loyalty Points</TableHead>
                <TableHead className="text-zinc-400">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {guestsError || !guests?.length ? (
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableCell colSpan={4} className="h-24 text-center text-zinc-500">
                    No guests found. Add one below.
                  </TableCell>
                </TableRow>
              ) : (
                guests.map((guest: any) => (
                  <TableRow key={guest.id} className="border-zinc-800 hover:bg-zinc-800/50">
                    <TableCell className="font-medium text-zinc-100">
                      {guest.first_name} {guest.last_name}
                    </TableCell>
                    <TableCell className="text-zinc-300">
                      <div className="flex flex-col text-sm">
                        <span>{guest.email || 'No email'}</span>
                        <span className="text-zinc-500 text-xs">{guest.phone || 'No phone'}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-zinc-400">
                      {guest.loyalty_points.toLocaleString()} pts
                    </TableCell>
                    <TableCell>
                      {guest.vip_status ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold bg-amber-500/10 text-amber-500">
                          <Star className="h-3 w-3 fill-amber-500" /> VIP
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-zinc-800 text-zinc-400">
                          Standard
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* Add Guest Form */}
          <div className="p-6 bg-zinc-950/50 border-t border-zinc-800">
            <h4 className="text-sm font-medium text-zinc-300 mb-4">Add New Guest</h4>
            <form action={addGuest} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400" htmlFor="first_name">First Name</label>
                <Input id="first_name" name="first_name" placeholder="Jane" required className="bg-zinc-900 border-zinc-700 text-white" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400" htmlFor="last_name">Last Name</label>
                <Input id="last_name" name="last_name" placeholder="Doe" required className="bg-zinc-900 border-zinc-700 text-white" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400" htmlFor="email">Email</label>
                <Input id="email" name="email" type="email" placeholder="jane@example.com" className="bg-zinc-900 border-zinc-700 text-white" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400" htmlFor="phone">Phone</label>
                <Input id="phone" name="phone" type="tel" placeholder="+1 (555) 000-0000" className="bg-zinc-900 border-zinc-700 text-white" />
              </div>
              <div className="space-y-2 flex flex-col justify-center h-full">
                <label className="text-xs font-medium text-zinc-400 flex items-center gap-2 cursor-pointer mt-auto mb-2">
                  <input type="checkbox" name="vip_status" className="rounded border-zinc-700 bg-zinc-900 text-primary focus:ring-primary h-4 w-4" />
                  Mark as VIP
                </label>
              </div>
              <div className="md:col-span-5 flex justify-end mt-2">
                <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90">
                  Save Guest Profile
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
