'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

export async function addRateAdjustment(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  const { data: userData } = await supabase
    .from('users')
    .select('tenant_id, role')
    .eq('id', user.id)
    .single()

  if (!['super_admin', 'hotel_owner', 'manager'].includes(userData?.role || '')) {
    redirect('/dashboard?error=Unauthorized')
  }

  const tenantId = userData?.tenant_id
  const roomTypeId = formData.get('room_type_id') as string
  const name = formData.get('name') as string
  const startDate = formData.get('start_date') as string
  const endDate = formData.get('end_date') as string
  const modifier = Number(formData.get('modifier_percentage'))

  const { error } = await supabase
    .from('rate_adjustments')
    .insert({
      tenant_id: tenantId,
      room_type_id: roomTypeId,
      name: name,
      start_date: startDate,
      end_date: endDate,
      modifier_percentage: modifier
    })

  if (error) {
    redirect('/dashboard/yield-management?error=Failed to add rate rule.')
  }

  revalidatePath('/dashboard/yield-management')
  redirect('/dashboard/yield-management?message=Rate rule added successfully.')
}

export async function deleteRateAdjustment(formData: FormData) {
  const supabase = await createClient()
  const id = formData.get('id') as string

  const { error } = await supabase
    .from('rate_adjustments')
    .delete()
    .eq('id', id)

  if (error) {
    redirect('/dashboard/yield-management?error=Failed to delete rule.')
  }

  revalidatePath('/dashboard/yield-management')
  redirect('/dashboard/yield-management?message=Rule removed.')
}
