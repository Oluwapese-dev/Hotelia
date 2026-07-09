'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

// Fetch all outlets for the current tenant
export async function getOutlets() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const { data } = await supabase
    .from('pos_outlets')
    .select('*')
    .eq('status', 'active')
    .order('name')
  
  return data || []
}

// Fetch all items for a specific outlet
export async function getOutletItems(outletId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const { data } = await supabase
    .from('pos_items')
    .select('*')
    .eq('outlet_id', outletId)
    .eq('status', 'active')
    .order('category')
    .order('name')
  
  return data || []
}

export async function postCartToFolio(roomId: string, cartItems: any[]) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { success: false, error: 'Unauthorized' }
  }

  const { data: userData } = await supabase
    .from('users')
    .select('tenant_id')
    .eq('id', user.id)
    .single()

  const tenantId = userData?.tenant_id

  // Find the active reservation and folio for this room
  const { data: activeReservation, error: resError } = await supabase
    .from('reservations')
    .select('id, folios(id)')
    .eq('tenant_id', tenantId)
    .eq('room_id', roomId)
    .eq('status', 'checked_in')
    .single()

  if (resError || !activeReservation || !activeReservation.folios || activeReservation.folios.length === 0) {
    return { success: false, error: 'No active checked-in guest found for this room.' }
  }

  const folioId = activeReservation.folios[0].id

  // Insert all cart items as charges
  const charges = cartItems.map(item => ({
    folio_id: folioId,
    amount: item.price * item.quantity,
    description: `POS: ${item.name} (x${item.quantity})`,
    charge_type: 'fnb' // we could refine this based on outlet type
  }))

  const { error: chargeError } = await supabase
    .from('charges')
    .insert(charges)

  if (chargeError) {
    return { success: false, error: 'Failed to post charges to room.' }
  }

  revalidatePath('/dashboard/pos')
  revalidatePath('/dashboard/billing')
  return { success: true }
}

export async function postOutletCharge(formData: FormData) {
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

  const tenantId = userData?.tenant_id
  const roomId = formData.get('room_id') as string
  const amount = Number(formData.get('amount'))
  const chargeType = formData.get('charge_type') as string
  const description = formData.get('description') as string

  // Find the active reservation and folio for this room
  const { data: activeReservation, error: resError } = await supabase
    .from('reservations')
    .select('id, folios(id)')
    .eq('tenant_id', tenantId)
    .eq('room_id', roomId)
    .eq('status', 'checked_in')
    .single()

  if (resError || !activeReservation || !activeReservation.folios || activeReservation.folios.length === 0) {
    redirect('/dashboard/pos?error=No active checked-in guest found for this room. Ensure the guest has checked in.')
  }

  const folioId = activeReservation.folios[0].id

  // Insert the charge
  const { error: chargeError } = await supabase
    .from('charges')
    .insert({
      folio_id: folioId,
      amount: amount,
      description: description,
      charge_type: chargeType
    })

  if (chargeError) {
    redirect('/dashboard/pos?error=Failed to post charge to room.')
  }

  revalidatePath('/dashboard/pos')
  revalidatePath('/dashboard/billing')
  redirect('/dashboard/pos?message=Charge posted successfully to the room.')
}
