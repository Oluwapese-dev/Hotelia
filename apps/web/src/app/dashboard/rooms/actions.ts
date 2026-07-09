'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function addRoom(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const propertyId = formData.get('property_id') as string
  const roomTypeId = formData.get('room_type_id') as string
  const roomNumber = formData.get('room_number') as string

  if (!propertyId || !roomTypeId || !roomNumber) {
    redirect('/dashboard/rooms?error=Missing required fields')
  }

  // Insert room
  const { error } = await supabase
    .from('rooms')
    .insert({
      property_id: propertyId,
      room_type_id: roomTypeId,
      room_number: roomNumber,
      status: 'clean'
    })

  if (error) {
    console.error('Error adding room:', error)
    // Handle unique constraint violation gracefully
    if (error.code === '23505') {
      redirect(`/dashboard/rooms?error=Room number ${roomNumber} already exists for this property.`)
    }
    redirect(`/dashboard/rooms?error=${encodeURIComponent(error.message || 'Could not add room')}`)
  }

  revalidatePath('/dashboard/rooms')
  redirect('/dashboard/rooms?message=Room added successfully')
}

export async function updateRoomStatus(roomId: string, status: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  const { error } = await supabase
    .from('rooms')
    .update({ status })
    .eq('id', roomId)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/dashboard/rooms')
  revalidatePath('/dashboard/housekeeping')
}
