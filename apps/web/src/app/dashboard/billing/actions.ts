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

  // Calculate balance
  const { data: tenantData } = await supabase.from('users').select('tenant_id').single()
  const taxRate = (await supabase.from('tenants').select('tax_rate').eq('id', tenantData?.tenant_id).single()).data?.tax_rate || 0
  
  const { data: folio } = await supabase
    .from('folios')
    .select('reservations(total_amount), charges(amount), payments(amount)')
    .eq('id', folioId)
    .single()

  const baseRate = folio?.reservations?.[0]?.total_amount || 0
  const totalCharges = folio?.charges?.reduce((sum: number, c: any) => sum + Number(c.amount), 0) || 0
  const subtotal = baseRate + totalCharges
  const taxAmount = subtotal * (taxRate / 100)
  const totalPayments = folio?.payments?.reduce((sum: number, p: any) => sum + Number(p.amount), 0) || 0
  const totalBalance = subtotal + taxAmount - totalPayments

  if (totalBalance > 0.01) { // small buffer for floating point errors
    redirect(`/dashboard/billing/${folioId}?error=Folio balance must be $0.00 to close`)
  }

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

export async function addPayment(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const folioId = formData.get('folio_id') as string
  const amount = parseFloat(formData.get('amount') as string)
  const paymentMethod = formData.get('payment_method') as string
  const referenceNumber = formData.get('reference_number') as string

  if (!folioId || isNaN(amount) || amount <= 0 || !paymentMethod) {
    redirect(`/dashboard/billing/${folioId}?error=Invalid payment details`)
  }

  const { data: userData } = await supabase.from('users').select('tenant_id').eq('id', user?.id).single()

  const { error } = await supabase
    .from('payments')
    .insert({
      tenant_id: userData?.tenant_id,
      folio_id: folioId,
      processed_by: user?.id,
      amount,
      payment_method: paymentMethod,
      reference_number: referenceNumber || null
    })

  if (error) {
    console.error('Error adding payment:', error)
    redirect(`/dashboard/billing/${folioId}?error=Could not record payment`)
  }

  revalidatePath(`/dashboard/billing/${folioId}`)
  redirect(`/dashboard/billing/${folioId}?message=Payment recorded successfully`)
}
