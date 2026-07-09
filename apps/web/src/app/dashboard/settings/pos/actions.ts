'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

export async function addOutlet(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const name = formData.get('name') as string
  const type = formData.get('type') as string

  const { error } = await supabase
    .from('pos_outlets')
    .insert({
      name,
      type,
      status: 'active'
    })

  if (error) {
    redirect(`/dashboard/settings/pos?error=Failed to add outlet: ${error.message}`)
  }

  revalidatePath('/dashboard/settings/pos')
  revalidatePath('/dashboard/pos')
  redirect('/dashboard/settings/pos?message=Outlet added successfully')
}

export async function addPosItem(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const outlet_id = formData.get('outlet_id') as string
  const name = formData.get('name') as string
  const category = formData.get('category') as string
  const price = Number(formData.get('price'))

  const { error } = await supabase
    .from('pos_items')
    .insert({
      outlet_id,
      name,
      category,
      price,
      status: 'active'
    })

  if (error) {
    redirect(`/dashboard/settings/pos?error=Failed to add item: ${error.message}`)
  }

  revalidatePath('/dashboard/settings/pos')
  revalidatePath('/dashboard/pos')
  redirect('/dashboard/settings/pos?message=Item added successfully')
}
