import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export default async function AuditLogsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // RBAC
  const { data: userData } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  const isOwnerOrAdmin = ['super_admin', 'hotel_owner'].includes(userData?.role || '')

  if (!isOwnerOrAdmin) {
    redirect('/dashboard?error=Unauthorized to view Audit Logs')
  }

  // Fetch Audit Logs
  const { data: logs, error } = await supabase
    .from('audit_logs')
    .select(`
      id,
      action,
      entity_type,
      entity_id,
      details,
      created_at,
      users ( email, first_name, last_name )
    `)
    .order('created_at', { ascending: false })
    .limit(100)

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Audit Logs</h1>
        <p className="text-zinc-400 mt-1">Track all critical actions taken by staff across your property. Showing last 100 entries.</p>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900 shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-zinc-800 hover:bg-transparent bg-zinc-950/50">
              <TableHead className="text-zinc-400">Timestamp</TableHead>
              <TableHead className="text-zinc-400">Staff Member</TableHead>
              <TableHead className="text-zinc-400">Action</TableHead>
              <TableHead className="text-zinc-400">Entity</TableHead>
              <TableHead className="text-zinc-400">Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {error || !logs?.length ? (
              <TableRow className="border-zinc-800 hover:bg-transparent">
                <TableCell colSpan={5} className="h-24 text-center text-zinc-500">
                  No audit logs found.
                </TableCell>
              </TableRow>
            ) : (
              logs.map((log: any) => (
                <TableRow key={log.id} className="border-zinc-800 hover:bg-zinc-800/50">
                  <TableCell className="text-zinc-400 text-sm whitespace-nowrap">
                    {new Date(log.created_at).toLocaleString()}
                  </TableCell>
                  <TableCell className="font-medium text-zinc-100">
                    {log.users?.first_name ? `${log.users.first_name} ${log.users.last_name}` : log.users?.email || 'System'}
                  </TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold
                      ${log.action.includes('CREATE') ? 'bg-green-500/10 text-green-500' : 
                        log.action.includes('UPDATE') ? 'bg-blue-500/10 text-blue-500' : 
                        log.action.includes('DELETE') ? 'bg-red-500/10 text-red-500' :
                        'bg-zinc-500/10 text-zinc-400'}`}
                    >
                      {log.action}
                    </span>
                  </TableCell>
                  <TableCell className="text-zinc-300">
                    {log.entity_type} <span className="text-xs text-zinc-500">({log.entity_id?.slice(0,8)}...)</span>
                  </TableCell>
                  <TableCell className="text-zinc-500 text-xs font-mono max-w-[200px] truncate" title={JSON.stringify(log.details)}>
                    {JSON.stringify(log.details)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
