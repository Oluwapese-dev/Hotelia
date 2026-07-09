'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

export async function addCharge(formData: FormData) {
  const supabase = await createClient()
  
  const folioId = formData.get('folio_id') as string
  const amount = parseFloat(formData.get('amount') as string)
  const description = formData.get('description') as string
  const chargeType = formData.get('charge_type') as string

  if (!folioId || isNaN(amount) || !description || !chargeType) {
    redirect(`/dashboard/billing/${folioId}?error=Invalid charge details`)
  }

  const { error } = await supabase
    .from('charges')
    .insert({
      folio_id: folioId,
      amount,
      description,
      charge_type: chargeType
    })

  if (error) {
    console.error('Error adding charge:', error)
    redirect(`/dashboard/billing/${folioId}?error=Could not add charge`)
  }

  revalidatePath(`/dashboard/billing/${folioId}`)
  redirect(`/dashboard/billing/${folioId}?message=Charge added successfully`)
}

export async function closeFolio(formData: FormData) {
  const supabase = await createClient()
  
  const folioId = formData.get('folio_id') as string

  const { error } = await supabase
    .from('folios')
    .update({ status: 'closed' })
    .eq('id', folioId)

  if (error) {
    console.error('Error closing folio:', error)
    redirect(`/dashboard/billing/${folioId}?error=Could not close folio`)
  }

  revalidatePath('/dashboard/billing')
  revalidatePath(`/dashboard/billing/${folioId}`)
  redirect(`/dashboard/billing/${folioId}?message=Folio closed successfully`)
}
