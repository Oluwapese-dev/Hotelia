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
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"


export default async function ReportsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // RBAC
  const { data: userData } = await supabase
    .from('users')
    .select('role, tenant_id')
    .eq('id', user.id)
    .single()

  const isManagerOrAbove = ['super_admin', 'hotel_owner', 'manager'].includes(userData?.role || '')

  if (!isManagerOrAbove) {
    redirect('/dashboard?error=Unauthorized to view Reports')
  }

  // Fetch all reservations for reports
  const { data: reservations, error } = await supabase
    .from('reservations')
    .select(`
      id,
      check_in_date,
      check_out_date,
      total_amount,
      status,
      guests ( first_name, last_name ),
      rooms ( room_number )
    `)
    .order('check_in_date', { ascending: false })

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Financial Reports</h1>
          <p className="text-zinc-400 mt-1">View and export historical reservation revenue.</p>
        </div>
        <a href="/api/export/reports">
          <Button variant="outline" className="border-zinc-700 hover:bg-zinc-800 text-zinc-300">
            <Download className="mr-2 h-4 w-4" /> Export CSV
          </Button>
        </a>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900 shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-zinc-800 hover:bg-transparent bg-zinc-950/50">
              <TableHead className="text-zinc-400">Date Range</TableHead>
              <TableHead className="text-zinc-400">Guest</TableHead>
              <TableHead className="text-zinc-400">Room</TableHead>
              <TableHead className="text-zinc-400">Status</TableHead>
              <TableHead className="text-zinc-400 text-right">Base Revenue</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {error || !reservations?.length ? (
              <TableRow className="border-zinc-800 hover:bg-transparent">
                <TableCell colSpan={5} className="h-24 text-center text-zinc-500">
                  No data available for reports.
                </TableCell>
              </TableRow>
            ) : (
              reservations.map((res: any) => (
                <TableRow key={res.id} className="border-zinc-800 hover:bg-zinc-800/50">
                  <TableCell className="text-zinc-300 text-sm whitespace-nowrap">
                    {new Date(res.check_in_date).toLocaleDateString()} - {new Date(res.check_out_date).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="font-medium text-zinc-100">
                    {res.guests?.first_name} {res.guests?.last_name}
                  </TableCell>
                  <TableCell className="text-zinc-400">
                    {res.rooms?.room_number || 'Unassigned'}
                  </TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold
                      ${res.status === 'confirmed' ? 'bg-blue-500/10 text-blue-500' : 
                        res.status === 'checked_in' ? 'bg-green-500/10 text-green-500' : 
                        res.status === 'checked_out' ? 'bg-zinc-500/10 text-zinc-400' :
                        'bg-red-500/10 text-red-500'}`}
                    >
                      {res.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-right text-zinc-300 font-medium">
                    ${Number(res.total_amount).toFixed(2)}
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
