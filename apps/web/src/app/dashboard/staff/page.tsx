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
import { updateRole, inviteStaff } from './actions'

export default async function StaffPage(props: { searchParams?: Promise<{ [key: string]: string | string[] | undefined }> }) {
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
    .select('role')
    .eq('id', user.id)
    .single()

  const role = userData?.role
  if (!['super_admin', 'hotel_owner', 'manager'].includes(role)) {
    redirect('/dashboard?error=Unauthorized')
  }

  // Fetch staff associated with the current user's tenant
  // RLS will automatically restrict this to the user's tenant
  const { data: staff, error: staffError } = await supabase
    .from('users')
    .select(`
      id,
      role,
      first_name,
      last_name,
      created_at
    `)
    .order('created_at', { ascending: false })

  // Since public.users doesn't have emails by default (auth.users has it),
  // we would normally query auth.users with admin client. 
  // For standard users viewing the list, they'll just see names and roles.

  return (
    <div className="space-y-10 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground mb-6">Staff & Roles</h1>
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

      {/* Staff List Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-foreground">Current Team</h2>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden shadow-sm">
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-800 hover:bg-transparent bg-zinc-950/50">
                <TableHead className="text-zinc-400">Name</TableHead>
                <TableHead className="text-zinc-400">Role</TableHead>
                <TableHead className="text-zinc-400">Joined</TableHead>
                <TableHead className="text-zinc-400 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {staffError || !staff?.length ? (
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableCell colSpan={4} className="h-24 text-center text-zinc-500">
                    No staff members found.
                  </TableCell>
                </TableRow>
              ) : (
                staff.map((member: any) => (
                  <TableRow key={member.id} className="border-zinc-800 hover:bg-zinc-800/50">
                    <TableCell className="font-medium text-zinc-100">
                      {member.first_name || member.last_name 
                        ? `${member.first_name || ''} ${member.last_name || ''}`.trim() 
                        : 'Unknown User'}
                    </TableCell>
                    <TableCell className="text-zinc-300">
                      <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                        {member.role.replace('_', ' ').toUpperCase()}
                      </span>
                    </TableCell>
                    <TableCell className="text-zinc-400 text-sm">
                      {new Date(member.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <form action={updateRole} className="flex justify-end items-center gap-2">
                        <input type="hidden" name="user_id" value={member.id} />
                        <select name="role" defaultValue={member.role} className="h-8 rounded-md border border-zinc-700 bg-zinc-900 px-2 text-xs text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300">
                          <option value="super_admin">Super Admin</option>
                          <option value="hotel_owner">Hotel Owner</option>
                          <option value="manager">Manager</option>
                          <option value="receptionist">Receptionist</option>
                          <option value="housekeeper">Housekeeper</option>
                        </select>
                        <Button type="submit" variant="secondary" size="sm" className="h-8 text-xs">
                          Update
                        </Button>
                      </form>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* Invite Staff Form */}
          <div className="p-6 bg-zinc-950/50 border-t border-zinc-800">
            <h4 className="text-sm font-medium text-zinc-300 mb-4">Invite New Staff Member</h4>
            <form action={inviteStaff} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400" htmlFor="first_name">First Name</label>
                <Input id="first_name" name="first_name" placeholder="John" required className="bg-zinc-900 border-zinc-700 text-white" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400" htmlFor="last_name">Last Name</label>
                <Input id="last_name" name="last_name" placeholder="Doe" required className="bg-zinc-900 border-zinc-700 text-white" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-medium text-zinc-400" htmlFor="email">Email Address</label>
                <Input id="email" name="email" type="email" placeholder="john.doe@hotelia.com" required className="bg-zinc-900 border-zinc-700 text-white" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-400" htmlFor="role">Assign Role</label>
                <select id="role" name="role" required className="flex h-9 w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1 text-sm text-white shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300">
                  <option value="manager">Manager</option>
                  <option value="receptionist">Receptionist</option>
                  <option value="housekeeper">Housekeeper</option>
                  <option value="hotel_owner">Hotel Owner</option>
                </select>
              </div>
              <div className="md:col-span-5 flex justify-end mt-2">
                <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90">
                  Send Email Invite
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
