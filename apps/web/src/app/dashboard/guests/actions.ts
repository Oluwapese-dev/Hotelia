'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function addGuest(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get current user's tenant ID
  const { data: userData } = await supabase
    .from('users')
    .select('tenant_id')
    .eq('id', user.id)
    .single()

  if (!userData?.tenant_id) {
    redirect('/dashboard/guests?error=Tenant not found')
  }

  const firstName = formData.get('first_name') as string
  const lastName = formData.get('last_name') as string
  const email = formData.get('email') as string
  const phone = formData.get('phone') as string
  const vipStatus = formData.get('vip_status') === 'on'

  if (!firstName || !lastName) {
    redirect('/dashboard/guests?error=First and Last name are required')
  }

  // Insert guest
  const { error } = await supabase
    .from('guests')
    .insert({
      tenant_id: userData.tenant_id,
      first_name: firstName,
      last_name: lastName,
      email: email || null,
      phone: phone || null,
      vip_status: vipStatus,
      loyalty_points: 0
    })

  if (error) {
    console.error('Error adding guest:', error)
    redirect(`/dashboard/guests?error=${encodeURIComponent(error.message || 'Could not add guest')}`)
  }

  revalidatePath('/dashboard/guests')
  redirect('/dashboard/guests?message=Guest added successfully')
}
