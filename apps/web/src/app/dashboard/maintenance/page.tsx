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
import { Input } from "@/components/ui/input"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle, CheckCircle2, Wrench } from "lucide-react"
import { addWorkOrder, resolveWorkOrder } from './actions'

export default async function MaintenancePage(props: { searchParams?: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const searchParams = await props.searchParams
  const error = searchParams?.error as string | undefined
  const message = searchParams?.message as string | undefined

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch rooms for the dropdown
  const { data: rooms } = await supabase
    .from('rooms')
    .select('id, room_number')
    .order('room_number')

  // Fetch open and in_progress work orders
  const { data: workOrders } = await supabase
    .from('work_orders')
    .select(`
      id,
      title,
      description,
      priority,
      status,
      created_at,
      rooms ( room_number ),
      reporter:users!reported_by ( email )
    `)
    .neq('status', 'resolved')
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Maintenance & Work Orders</h1>
        <p className="text-zinc-400 mt-1">Manage facility issues and repair requests.</p>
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
        <div className="md:col-span-2 space-y-6">
          {/* Active Work Orders */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-zinc-800 bg-zinc-950/50">
              <h2 className="font-semibold text-white">Active Tickets</h2>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableHead className="text-zinc-400">Room</TableHead>
                  <TableHead className="text-zinc-400">Issue</TableHead>
                  <TableHead className="text-zinc-400">Priority</TableHead>
                  <TableHead className="text-zinc-400 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!workOrders?.length ? (
                  <TableRow className="border-zinc-800 hover:bg-transparent">
                    <TableCell colSpan={4} className="h-24 text-center text-zinc-500">
                      No active work orders. Everything is working perfectly!
                    </TableCell>
                  </TableRow>
                ) : (
                  workOrders.map((ticket: any) => (
                    <TableRow key={ticket.id} className="border-zinc-800 hover:bg-zinc-800/50">
                      <TableCell className="font-medium text-white">{ticket.rooms?.room_number}</TableCell>
                      <TableCell>
                        <div className="font-medium text-zinc-200">{ticket.title}</div>
                        <div className="text-xs text-zinc-500 truncate max-w-[200px]">{ticket.description}</div>
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold
                          ${ticket.priority === 'urgent' ? 'bg-red-500/10 text-red-500' : 
                            ticket.priority === 'high' ? 'bg-orange-500/10 text-orange-500' : 
                            'bg-zinc-500/10 text-zinc-400'}`}
                        >
                          {ticket.priority.toUpperCase()}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <form action={resolveWorkOrder}>
                          <input type="hidden" name="id" value={ticket.id} />
                          <Button type="submit" size="sm" variant="outline" className="border-green-500/20 text-green-500 hover:bg-green-500/10">
                            Mark Resolved
                          </Button>
                        </form>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Create Work Order Form */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 shadow-sm h-fit">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center">
            <Wrench className="h-5 w-5 mr-2 text-zinc-400" /> New Work Order
          </h2>
          <form action={addWorkOrder} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Room</label>
              <select 
                name="room_id" 
                required 
                className="flex h-10 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="">Select a room...</option>
                {rooms?.map((room: any) => (
                  <option key={room.id} value={room.id}>Room {room.room_number}</option>
                ))}
              </select>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Issue Title</label>
              <Input name="title" placeholder="e.g. Broken AC" required className="bg-zinc-950 border-zinc-800" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Description</label>
              <textarea 
                name="description" 
                rows={3}
                placeholder="Details about the issue..."
                className="flex w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
              ></textarea>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Priority</label>
              <select 
                name="priority" 
                required 
                className="flex h-10 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="low">Low - When possible</option>
                <option value="high">High - Needs attention soon</option>
                <option value="urgent">Urgent - Impacting guest stay</option>
              </select>
            </div>

            <Button type="submit" className="w-full">Create Ticket</Button>
          </form>
        </div>
      </div>
    </div>
  )
}
