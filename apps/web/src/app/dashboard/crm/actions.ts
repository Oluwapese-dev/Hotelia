'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getLoyaltyTiers() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('loyalty_tiers')
    .select('*')
    .order('min_points', { ascending: true })

  if (error) {
    console.error('Error fetching tiers:', error)
    return []
  }
  return data
}

export async function addLoyaltyTier(formData: FormData) {
  const supabase = await createClient()
  
  const name = formData.get('name') as string
  const min_points = parseInt(formData.get('min_points') as string) || 0
  const discount_percentage = parseFloat(formData.get('discount_percentage') as string) || 0.00

  // We need the tenant_id, so let's get the current user
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')
    
  // Get user's tenant
  const { data: profile } = await supabase.from('users').select('tenant_id').eq('id', user.id).single()
  
  if (!profile) throw new Error('No profile')

  const { error } = await supabase
    .from('loyalty_tiers')
    .insert({
      tenant_id: profile.tenant_id,
      name,
      min_points,
      discount_percentage
    })

  if (error) {
    console.error('Error adding tier:', error)
    throw new Error('Failed to add tier')
  }

  revalidatePath('/dashboard/crm')
}

export async function deleteLoyaltyTier(id: string) {
  const supabase = await createClient()
  await supabase.from('loyalty_tiers').delete().eq('id', id)
  revalidatePath('/dashboard/crm')
}

export async function getGuests() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('guests')
    .select(`
      *,
      loyalty_tiers ( name, discount_percentage ),
      reservations ( total_amount )
    `)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching guests:', error)
    return []
  }
  return data
}
