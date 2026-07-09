import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(req: NextRequest) {
  const secretHash = process.env.FLUTTERWAVE_WEBHOOK_HASH
  if (!secretHash) {
    return NextResponse.json({ error: 'Flutterwave webhook hash not set' }, { status: 500 })
  }

  const signature = req.headers.get('verif-hash')

  // Verify signature
  if (!signature || signature !== secretHash) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  let payload
  try {
    payload = await req.json()
  } catch (err) {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 })
  }

  // Handle successful charge
  if (payload.event === 'charge.completed' && payload.data?.status === 'successful') {
    const data = payload.data
    const reservationId = data.meta?.reservation_id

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
        const amountPaid = data.amount
        
        await supabase
          .from('charges')
          .insert({
            folio_id: folioData.id,
            amount: -amountPaid,
            description: 'Online Payment (Flutterwave)',
            charge_type: 'other' 
          })
      }
    }
  }

  return NextResponse.json({ status: 'success' })
}
