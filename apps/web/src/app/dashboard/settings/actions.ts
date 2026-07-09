'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import crypto from 'crypto'

export async function addProperty(formData: FormData) {
  const supabase = await createClient()
  
  const name = formData.get('name') as string
  const address = formData.get('address') as string
  const starRating = parseInt(formData.get('star_rating') as string)
  const currency = formData.get('currency') as string

  if (!name || !address || isNaN(starRating) || !currency) {
    redirect('/dashboard/settings?error=Invalid property details')
  }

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
    redirect('/dashboard/settings?error=User tenant not found')
  }

  const { error } = await supabase
    .from('properties')
    .insert({
      tenant_id: userData.tenant_id,
      name,
      address,
      star_rating: starRating,
      currency
    })

  if (error) {
    console.error('Error adding property:', error)
    redirect('/dashboard/settings?error=Could not add property')
  }

  revalidatePath('/dashboard/settings')
  redirect('/dashboard/settings?message=Property added successfully')
}

export async function addRoomType(formData: FormData) {
  const supabase = await createClient()
  
  const propertyId = formData.get('property_id') as string
  const name = formData.get('name') as string
  const description = formData.get('description') as string
  const basePrice = parseFloat(formData.get('base_price') as string)
  const capacity = parseInt(formData.get('capacity') as string)

  if (!propertyId || !name || isNaN(basePrice) || isNaN(capacity)) {
    redirect('/dashboard/settings?error=Invalid room type details')
  }

  const { error } = await supabase
    .from('room_types')
    .insert({
      property_id: propertyId,
      name,
      description,
      base_price: basePrice,
      capacity
    })

  if (error) {
    console.error('Error adding room type:', error)
    redirect('/dashboard/settings?error=Could not add room type')
  }

  revalidatePath('/dashboard/settings')
  redirect('/dashboard/settings?message=Room type added successfully')
}

export async function updateTenantName(formData: FormData) {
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

  if (!['super_admin', 'hotel_owner'].includes(userData?.role || '')) {
    redirect('/dashboard/settings/branding?error=Unauthorized')
  }

  if (!userData?.tenant_id) {
    redirect('/dashboard/settings/branding?error=Tenant not found')
  }

  const name = formData.get('name') as string
  if (!name || name.trim() === '') {
    redirect('/dashboard/settings/branding?error=Brand name cannot be empty')
  }

  const { error } = await supabase
    .from('tenants')
    .update({ name: name.trim() })
    .eq('id', userData.tenant_id)

  if (error) {
    console.error('Error updating brand name:', error)
    redirect('/dashboard/settings/branding?error=Could not update brand name')
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard/settings/branding?message=Brand name updated successfully')
}

export async function updateTaxRate(formData: FormData) {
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

  if (!['super_admin', 'hotel_owner'].includes(userData?.role || '')) {
    redirect('/dashboard/settings/taxes?error=Unauthorized')
  }

  if (!userData?.tenant_id) {
    redirect('/dashboard/settings/taxes?error=Tenant not found')
  }

  const taxRate = parseFloat(formData.get('tax_rate') as string)
  if (isNaN(taxRate) || taxRate < 0) {
    redirect('/dashboard/settings/taxes?error=Invalid tax rate')
  }

  const { error } = await supabase
    .from('tenants')
    .update({ tax_rate: taxRate })
    .eq('id', userData.tenant_id)

  if (error) {
    console.error('Error updating tax rate:', error)
    redirect('/dashboard/settings/taxes?error=Could not update tax rate')
  }

  revalidatePath('/dashboard/settings/taxes')
  redirect('/dashboard/settings/taxes?message=Tax rate updated successfully')
}

export async function generateApiKey(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: userData } = await supabase
    .from('users')
    .select('tenant_id, role')
    .eq('id', user.id)
    .single()

  if (!['super_admin', 'hotel_owner'].includes(userData?.role || '')) {
    redirect('/dashboard/settings?error=Unauthorized')
  }

  const name = formData.get('name') as string
  if (!name) {
    redirect('/dashboard/settings?error=API key name is required')
  }

  // Generate a secure API key
  const rawKey = `htl_live_${crypto.randomBytes(24).toString('hex')}`
  const keyHash = crypto.createHash('sha256').update(rawKey).digest('hex')
  const preview = `htl_live_...${rawKey.slice(-4)}`

  const { error } = await supabase
    .from('api_keys')
    .insert({
      tenant_id: userData!.tenant_id,
      name,
      key_hash: keyHash,
      preview
    })

  if (error) {
    console.error('Error generating API key:', error)
    redirect('/dashboard/settings?error=Could not generate API key')
  }

  revalidatePath('/dashboard/settings')
  // We pass the raw key back so the user can copy it once!
  redirect(`/dashboard/settings?message=Key Generated: ${rawKey}`)
}

export async function revokeApiKey(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: userData } = await supabase
    .from('users')
    .select('tenant_id, role')
    .eq('id', user.id)
    .single()

  if (!['super_admin', 'hotel_owner'].includes(userData?.role || '')) {
    redirect('/dashboard/settings?error=Unauthorized')
  }

  const id = formData.get('id') as string

  const { error } = await supabase
    .from('api_keys')
    .delete()
    .eq('id', id)
    .eq('tenant_id', userData!.tenant_id)

  if (error) {
    console.error('Error revoking API key:', error)
    redirect('/dashboard/settings?error=Could not revoke API key')
  }

  revalidatePath('/dashboard/settings')
  redirect('/dashboard/settings?message=API key revoked successfully')
}