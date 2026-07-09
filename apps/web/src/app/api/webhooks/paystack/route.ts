import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { createClient } from '@supabase/supabase-js'

export async function POST(req: NextRequest) {
  const secret = process.env.PAYSTACK_SECRET_KEY
  if (!secret) {
    return NextResponse.json({ error: 'Paystack secret key not set' }, { status: 500 })
  }

  const payload = await req.text()
  const signature = req.headers.get('x-paystack-signature')

  if (!signature) {
    return NextResponse.json({ error: 'Missing Paystack signature' }, { status: 400 })
  }

  // Verify signature
  const hash = crypto.createHmac('sha512', secret).update(payload).digest('hex')
  if (hash !== signature) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  let event
  try {
    event = JSON.parse(payload)
  } catch (err) {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 })
  }

  // Handle successful charge
  if (event.event === 'charge.success') {
    const data = event.data
    const reservationId = data.metadata?.reservation_id

    if (reservationId) {
      // Bypass RLS
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
      const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
      const supabase = createClient(supabaseUrl, supabaseServiceKey || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

      const { data: folioData, error: folioError } = await supabase
        .from('folios')
        .select('id')
        .eq('reservation_id', reservationId)
        .single()

      if (folioData && !folioError) {
        const amountPaid = data.amount / 100 // Convert from kobo to NGN
        
        await supabase
          .from('charges')
          .insert({
            folio_id: folioData.id,
            amount: -amountPaid,
            description: 'Online Payment (Paystack)',
            charge_type: 'other' 
          })
      }
    }
  }

  return NextResponse.json({ status: 'success' })
}
