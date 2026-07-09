'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function changeRoomStatus(roomId: string, newStatus: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  // Update room status
  const { error: roomError } = await supabase
    .from('rooms')
    .update({ status: newStatus })
    .eq('id', roomId)

  if (roomError) {
    throw new Error(roomError.message)
  }

  // Log to housekeeping_logs
  await supabase
    .from('housekeeping_logs')
    .insert({
      room_id: roomId,
      assigned_to: user.id,
      status: newStatus === 'clean' ? 'completed' : 'in_progress',
      notes: `Status changed to ${newStatus}`
    })

  // Audit Log
  await supabase.from('audit_logs').insert({
    user_id: user.id,
    action: 'UPDATE_ROOM_STATUS',
    entity_type: 'rooms',
    entity_id: roomId,
    details: { new_status: newStatus }
  })

  revalidatePath('/dashboard/housekeeping')
  revalidatePath('/dashboard/rooms')
}
