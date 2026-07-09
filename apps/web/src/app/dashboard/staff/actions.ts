'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient as createAdminClient } from '@supabase/supabase-js'

export async function updateRole(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const userId = formData.get('user_id') as string
  const newRole = formData.get('role') as string

  if (!userId || !newRole) {
    redirect('/dashboard/staff?error=Missing user ID or role')
  }

  const { error } = await supabase
    .from('users')
    .update({ role: newRole })
    .eq('id', userId)

  if (error) {
    console.error('Error updating role:', error)
    redirect(`/dashboard/staff?error=${encodeURIComponent(error.message || 'Could not update role')}`)
  }

  revalidatePath('/dashboard/staff')
  redirect('/dashboard/staff?message=Role updated successfully')
}

export async function inviteStaff(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const email = formData.get('email') as string
  const role = formData.get('role') as string
  const firstName = formData.get('first_name') as string
  const lastName = formData.get('last_name') as string

  if (!email || !role) {
    redirect('/dashboard/staff?error=Missing email or role')
  }

  // Ensure Service Role Key is available
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL

  if (!serviceRoleKey || !supabaseUrl) {
    console.error("Missing SUPABASE_SERVICE_ROLE_KEY in .env")
    redirect('/dashboard/staff?error=Service Role Key is missing in .env. Cannot invite users.')
  }

  // Get current user's tenant ID
  const { data: userData } = await supabase
    .from('users')
    .select('tenant_id')
    .eq('id', user.id)
    .single()

  if (!userData?.tenant_id) {
    redirect('/dashboard/staff?error=Your tenant could not be found')
  }

  const adminClient = createAdminClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  })

  // 1. Invite the user via Supabase Auth
  const { data: inviteData, error: inviteError } = await adminClient.auth.admin.inviteUserByEmail(email, {
    data: {
      first_name: firstName,
      last_name: lastName
    }
  })

  if (inviteError) {
    console.error('Error inviting user:', inviteError)
    redirect(`/dashboard/staff?error=${encodeURIComponent(inviteError.message || 'Failed to send invite')}`)
  }

  const newUserId = inviteData.user.id

  // 2. Insert into public.users with the appropriate role
  const { error: dbError } = await adminClient
    .from('users')
    .insert({
      id: newUserId,
      tenant_id: userData.tenant_id,
      role: role,
      first_name: firstName,
      last_name: lastName
    })

  if (dbError) {
    console.error('Error adding user to public.users:', dbError)
    // If it already exists, just update it
    if (dbError.code === '23505') {
       await adminClient.from('users').update({ role, tenant_id: userData.tenant_id }).eq('id', newUserId)
    } else {
       redirect(`/dashboard/staff?error=${encodeURIComponent(dbError.message || 'Failed to assign role')}`)
    }
  }

  revalidatePath('/dashboard/staff')
  redirect('/dashboard/staff?message=Staff member invited successfully')
}
