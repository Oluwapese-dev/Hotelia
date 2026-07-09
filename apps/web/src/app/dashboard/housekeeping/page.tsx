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
import { StatusButton } from './status-button'

export default async function HousekeepingPage(props: { searchParams?: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const searchParams = await props.searchParams
  const error = searchParams?.error as string | undefined
  const message = searchParams?.message as string | undefined

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch rooms with properties and room types
  const { data: rooms, error: roomsError } = await supabase
    .from('rooms')
    .select(`
      id,
      room_number,
      status,
      properties ( name ),
      room_types ( name )
    `)
    .order('room_number', { ascending: true })

  return (
    <div className="space-y-10 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground mb-6">Housekeeping</h1>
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
          <h2 className="text-xl font-semibold text-foreground">Room Status Board</h2>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden shadow-sm">
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-800 hover:bg-transparent bg-zinc-950/50">
                <TableHead className="text-zinc-400">Room</TableHead>
                <TableHead className="text-zinc-400">Property</TableHead>
                <TableHead className="text-zinc-400">Type</TableHead>
                <TableHead className="text-zinc-400">Current Status</TableHead>
                <TableHead className="text-zinc-400 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {roomsError || !rooms?.length ? (
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableCell colSpan={5} className="h-24 text-center text-zinc-500">
                    No rooms found. Add some in Settings first.
                  </TableCell>
                </TableRow>
              ) : (
                rooms.map((room: any) => (
                  <TableRow key={room.id} className="border-zinc-800 hover:bg-zinc-800/50">
                    <TableCell className="font-bold text-lg text-white">
                      {room.room_number}
                    </TableCell>
                    <TableCell className="text-zinc-300">
                      {room.properties?.name}
                    </TableCell>
                    <TableCell className="text-zinc-400">
                      {room.room_types?.name}
                    </TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold
                        ${room.status === 'clean' ? 'bg-green-500/10 text-green-500' : 
                          room.status === 'dirty' ? 'bg-red-500/10 text-red-500 border-red-500/20 border' : 
                          room.status === 'occupied' ? 'bg-blue-500/10 text-blue-500' :
                          'bg-yellow-500/10 text-yellow-500'}`}
                      >
                        {room.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <StatusButton roomId={room.id} status="clean" currentStatus={room.status} />
                        <StatusButton roomId={room.id} status="dirty" currentStatus={room.status} />
                        <StatusButton roomId={room.id} status="maintenance" currentStatus={room.status} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}
