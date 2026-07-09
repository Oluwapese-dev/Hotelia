import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

function getSupabase() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''
  return createClient(supabaseUrl, supabaseServiceKey)
}

export async function POST(request: Request) {
  const supabase = getSupabase()
  try {
    const apiKeyHeader = request.headers.get('x-api-key')
    if (!apiKeyHeader) {
      return NextResponse.json({ error: 'Missing x-api-key header' }, { status: 401 })
    }

    const { data: apiKeyData, error: authError } = await supabase
      .from('api_keys')
      .select('tenant_id, id')
      .eq('key_hash', apiKeyHeader)
      .single()

    if (authError || !apiKeyData) {
      return NextResponse.json({ error: 'Invalid API Key' }, { status: 401 })
    }

    supabase.from('api_keys').update({ last_used_at: new Date().toISOString() }).eq('id', apiKeyData.id).then()

    const body = await request.json()
    const { 
      property_id, 
      room_type_id, 
      check_in_date, 
      check_out_date, 
      guest_first_name, 
      guest_last_name, 
      guest_email,
      total_amount
    } = body

    if (!property_id || !room_type_id || !check_in_date || !check_out_date || !guest_first_name || !guest_last_name) {
      return NextResponse.json({ error: 'Missing required booking fields' }, { status: 400 })
    }

    // Verify Property belongs to Tenant
    const { data: property, error: propertyError } = await supabase
      .from('properties')
      .select('id')
      .eq('id', property_id)
      .eq('tenant_id', apiKeyData.tenant_id)
      .single()

    if (propertyError || !property) {
      return NextResponse.json({ error: 'Property not found or unauthorized' }, { status: 404 })
    }

    // Call the unified booking RPC function
    // Since we are using the service role key, we bypass RLS, but the RPC function handles the transactional inserts
    const { data: reservationId, error: bookingError } = await supabase.rpc('create_public_booking', {
      p_tenant_id: apiKeyData.tenant_id,
      p_property_id: property_id,
      p_room_type_id: room_type_id,
      p_check_in_date: check_in_date,
      p_check_out_date: check_out_date,
      p_first_name: guest_first_name,
      p_last_name: guest_last_name,
      p_email: guest_email || null,
      p_phone: null,
      p_total_amount: total_amount || 0
    })

    if (bookingError || !reservationId) {
      console.error("RPC Booking Error:", bookingError)
      // This could fail if there's no availability (due to our trigger logic or RPC logic if implemented)
      // We will assume a failure here might mean "No availability" or invalid data
      return NextResponse.json({ error: bookingError?.message || 'Failed to create booking. Room might be unavailable.' }, { status: 409 })
    }

    return NextResponse.json({ 
      success: true, 
      reservation_id: reservationId,
      message: 'Booking successfully created'
    }, { status: 201 })

  } catch (error: any) {
    console.error("Booking API Error:", error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
