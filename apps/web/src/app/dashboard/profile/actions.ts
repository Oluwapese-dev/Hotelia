'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

export async function updateProfileDetails(formData: FormData) {
  const supabase = await createClient()
  
  const firstName = formData.get('first_name') as string
  const lastName = formData.get('last_name') as string

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { error } = await supabase
    .from('users')
    .update({ 
      first_name: firstName, 
      last_name: lastName 
    })
    .eq('id', user.id)

  if (error) {
    console.error('Error updating profile:', error)
    redirect('/dashboard/profile?error=Could not update profile details')
  }

  revalidatePath('/dashboard/profile')
  redirect('/dashboard/profile?message=Profile details updated successfully')
}

export async function updateEmail(formData: FormData) {
  const supabase = await createClient()
  
  const email = formData.get('email') as string

  const { error } = await supabase.auth.updateUser({ email })

  if (error) {
    console.error('Error updating email:', error)
    redirect(`/dashboard/profile?error=${encodeURIComponent(error.message)}`)
  }

  revalidatePath('/dashboard/profile')
  redirect('/dashboard/profile?message=Email update initiated. Please check both your old and new email addresses to confirm.')
}

export async function updatePassword(formData: FormData) {
  const supabase = await createClient()
  
  const password = formData.get('password') as string
  const confirmPassword = formData.get('confirm_password') as string

  if (password !== confirmPassword) {
    redirect('/dashboard/profile?error=Passwords do not match')
  }

  const { error } = await supabase.auth.updateUser({ password })

  if (error) {
    console.error('Error updating password:', error)
    redirect(`/dashboard/profile?error=${encodeURIComponent(error.message)}`)
  }

  revalidatePath('/dashboard/profile')
  redirect('/dashboard/profile?message=Password updated successfully')
}
