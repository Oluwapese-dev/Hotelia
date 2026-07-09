'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { createClient } from '@/utils/supabase/server'

// Phase 10: Multi-Property Franchise Mode
export async function setActiveProperty(propertyId: string) {
  const cookieStore = await cookies()
  cookieStore.set('active_property_id', propertyId, { path: '/' })
  revalidatePath('/dashboard', 'layout')
}

export async function createGuest(formData: FormData) {
  const supabase = await createClient()

  // Get current user to figure out the tenant_id
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  // We actually need the user's tenant_id, but the RLS `tenant_id = current_user_tenant_id()` 
  // will handle it if we fetch it, or we can look it up.
  const { data: profile } = await supabase
    .from('users')
    .select('tenant_id')
    .eq('id', user.id)
    .single()

  if (!profile) throw new Error('User profile not found')

  const { error } = await supabase.from('guests').insert({
    tenant_id: profile.tenant_id,
    first_name: formData.get('first_name'),
    last_name: formData.get('last_name'),
    email: formData.get('email') || null,
    phone: formData.get('phone') || null,
    vip_status: formData.get('vip_status') === 'on',
  })

  if (error) {
    console.error(error)
    redirect('/dashboard/guests/new?error=Failed to create guest')
  }

  revalidatePath('/dashboard/guests')
  redirect('/dashboard/guests')
}

export async function createRoom(formData: FormData) {
  const supabase = await createClient()

  const { error } = await supabase.from('rooms').insert({
    property_id: formData.get('property_id'),
    room_type_id: formData.get('room_type_id'),
    room_number: formData.get('room_number'),
    status: formData.get('status') || 'clean',
  })

  if (error) {
    console.error(error)
    redirect('/dashboard/rooms/new?error=Failed to create room')
  }

  revalidatePath('/dashboard/rooms')
  redirect('/dashboard/rooms')
}

export async function createReservation(formData: FormData) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { data: profile } = await supabase
    .from('users')
    .select('tenant_id')
    .eq('id', user.id)
    .single()

  const { error } = await supabase.from('reservations').insert({
    tenant_id: profile?.tenant_id,
    property_id: formData.get('property_id'),
    guest_id: formData.get('guest_id'),
    room_id: formData.get('room_id') || null,
    check_in_date: formData.get('check_in_date'),
    check_out_date: formData.get('check_out_date'),
    status: 'confirmed',
    total_amount: formData.get('total_amount') || 0,
  })

  if (error) {
    console.error(error)
    redirect('/dashboard/reservations/new?error=Failed to create reservation')
  }

  revalidatePath('/dashboard/reservations')
  redirect('/dashboard/reservations')
}

export async function updateRoomStatus(formData: FormData) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('rooms')
    .update({ status: formData.get('new_status') })
    .eq('id', formData.get('room_id'))

  if (error) {
    console.error(error)
  }

  revalidatePath('/dashboard/housekeeping')
  revalidatePath('/dashboard/rooms')
}
