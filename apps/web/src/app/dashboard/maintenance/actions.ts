'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

export async function addWorkOrder(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  const { data: userData } = await supabase
    .from('users')
    .select('tenant_id')
    .eq('id', user.id)
    .single()

  if (!userData?.tenant_id) {
    throw new Error('User tenant not found')
  }

  const roomId = formData.get('room_id') as string
  const title = formData.get('title') as string
  const description = formData.get('description') as string
  const priority = formData.get('priority') as string

  if (!roomId || !title) {
    redirect('/dashboard/maintenance?error=Room and Title are required')
  }

  const { error } = await supabase
    .from('work_orders')
    .insert({
      tenant_id: userData.tenant_id,
      room_id: roomId,
      reported_by: user.id,
      title,
      description,
      priority,
      status: 'open'
    })

  if (error) {
    console.error('Error adding work order:', error)
    redirect('/dashboard/maintenance?error=Could not create work order')
  }

  revalidatePath('/dashboard/maintenance')
  revalidatePath('/dashboard/rooms')
  redirect('/dashboard/maintenance?message=Work order created successfully')
}

export async function resolveWorkOrder(formData: FormData) {
  const supabase = await createClient()
  
  const id = formData.get('id') as string
  
  if (!id) {
    redirect('/dashboard/maintenance?error=Work order ID required')
  }

  const { error } = await supabase
    .from('work_orders')
    .update({ 
      status: 'resolved',
      resolved_at: new Date().toISOString()
    })
    .eq('id', id)

  if (error) {
    console.error('Error resolving work order:', error)
    redirect('/dashboard/maintenance?error=Could not resolve work order')
  }

  revalidatePath('/dashboard/maintenance')
  revalidatePath('/dashboard/rooms')
}
