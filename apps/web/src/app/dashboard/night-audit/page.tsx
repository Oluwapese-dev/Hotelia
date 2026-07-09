import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle, CheckCircle2, Moon } from "lucide-react"
import { runNightAudit } from './actions'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export default async function NightAuditPage(props: { searchParams?: Promise<{ [key: string]: string | string[] | undefined }> }) {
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

  if (!['super_admin', 'hotel_owner', 'manager'].includes(userData?.role || '')) {
    redirect('/dashboard?error=Only Managers can access Night Audit')
  }

  // Fetch past night audits
  const { data: pastAudits } = await supabase
    .from('night_audits')
    .select(`
      id,
      audit_date,
      rooms_processed,
      no_shows_processed,
      total_revenue_posted,
      created_at,
      processor:users!processed_by ( first_name, last_name )
    `)
    .order('created_at', { ascending: false })
    .limit(10)

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center">
          <Moon className="mr-3 h-8 w-8 text-indigo-400" />
          Night Audit
        </h1>
        <p className="text-zinc-400 mt-1">Run end-of-day operations, post room charges, and process no-shows.</p>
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

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-1">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 shadow-sm sticky top-6">
            <h2 className="text-xl font-semibold text-white mb-4">Run Audit</h2>
            <p className="text-sm text-zinc-400 mb-6">
              Running the Night Audit will:
            </p>
            <ul className="text-sm text-zinc-300 space-y-2 mb-8 list-disc list-inside">
              <li>Post daily room charges to all in-house guests.</li>
              <li>Mark confirmed reservations past check-in as No-Shows.</li>
              <li>Generate a snapshot of the day's revenue.</li>
            </ul>

            <form action={runNightAudit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Audit Date</label>
                <input 
                  type="date" 
                  name="audit_date" 
                  defaultValue={new Date().toISOString().split('T')[0]}
                  required
                  className="flex h-10 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white">
                Execute Night Audit
              </Button>
            </form>
          </div>
        </div>

        <div className="md:col-span-2 space-y-6">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-zinc-800 bg-zinc-950/50">
              <h2 className="font-semibold text-white">Recent Audits</h2>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableHead className="text-zinc-400">Date</TableHead>
                  <TableHead className="text-zinc-400">Processed By</TableHead>
                  <TableHead className="text-zinc-400">Rooms</TableHead>
                  <TableHead className="text-zinc-400">No Shows</TableHead>
                  <TableHead className="text-zinc-400 text-right">Revenue Posted</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!pastAudits?.length ? (
                  <TableRow className="border-zinc-800 hover:bg-transparent">
                    <TableCell colSpan={5} className="h-24 text-center text-zinc-500">
                      No night audits have been run yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  pastAudits.map((audit: any) => (
                    <TableRow key={audit.id} className="border-zinc-800 hover:bg-zinc-800/50">
                      <TableCell className="font-medium text-white">
                        {audit.audit_date}
                        <div className="text-xs text-zinc-500 font-normal">{new Date(audit.created_at).toLocaleTimeString()}</div>
                      </TableCell>
                      <TableCell className="text-zinc-300">
                        {audit.processor ? `${audit.processor.first_name} ${audit.processor.last_name}` : 'System'}
                      </TableCell>
                      <TableCell className="text-zinc-300">{audit.rooms_processed}</TableCell>
                      <TableCell className="text-zinc-300">{audit.no_shows_processed}</TableCell>
                      <TableCell className="text-right text-indigo-400 font-medium">
                        ${Number(audit.total_revenue_posted).toFixed(2)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  )
}
