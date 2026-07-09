import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

function getSupabase() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''
  return createClient(supabaseUrl, supabaseServiceKey)
}

export async function GET(request: Request) {
  const supabase = getSupabase()
  try {
    const { searchParams } = new URL(request.url)
    const propertyId = searchParams.get('property_id')
    const startDate = searchParams.get('start_date')
    const endDate = searchParams.get('end_date')

    if (!propertyId || !startDate || !endDate) {
      return NextResponse.json({ error: 'Missing required parameters: property_id, start_date, end_date' }, { status: 400 })
    }

    // 1. Authenticate Request
    const apiKeyHeader = request.headers.get('x-api-key')
    if (!apiKeyHeader) {
      return NextResponse.json({ error: 'Missing x-api-key header' }, { status: 401 })
    }

    // In a production app, we would hash the provided apiKeyHeader and compare it to the database key_hash
    // For this implementation, we will assume the apiKeyHeader is the actual hash stored in the DB (simplification)
    const { data: apiKeyData, error: authError } = await supabase
      .from('api_keys')
      .select('tenant_id, id')
      .eq('key_hash', apiKeyHeader)
      .single()

    if (authError || !apiKeyData) {
      return NextResponse.json({ error: 'Invalid API Key' }, { status: 401 })
    }

    // Update last_used_at async
    supabase.from('api_keys').update({ last_used_at: new Date().toISOString() }).eq('id', apiKeyData.id).then()

    // 2. Fetch Property to ensure it belongs to this tenant
    const { data: property, error: propertyError } = await supabase
      .from('properties')
      .select('id')
      .eq('id', propertyId)
      .eq('tenant_id', apiKeyData.tenant_id)
      .single()

    if (propertyError || !property) {
      return NextResponse.json({ error: 'Property not found or unauthorized' }, { status: 404 })
    }

    // 3. Fetch all rooms for this property grouped by room_type
    const { data: rooms } = await supabase
      .from('rooms')
      .select('id, room_type_id')
      .eq('property_id', propertyId)

    if (!rooms) {
      return NextResponse.json({ availability: [] })
    }

    const totalRoomsByType = rooms.reduce((acc: any, room: any) => {
      acc[room.room_type_id] = (acc[room.room_type_id] || 0) + 1
      return acc
    }, {})

    // 4. Fetch overlapping reservations
    // Overlap condition:
    // reservation.check_in_date < requested_end_date AND reservation.check_out_date > requested_start_date
    // Exclude cancelled/no-show reservations
    const { data: overlappingReservations } = await supabase
      .from('reservations')
      .select('id, room_id, rooms(room_type_id)')
      .eq('property_id', propertyId)
      .in('status', ['confirmed', 'checked_in'])
      .lt('check_in_date', endDate)
      .gt('check_out_date', startDate)

    const bookedRoomsByType = (overlappingReservations || []).reduce((acc: any, res: any) => {
      // If a room is explicitly assigned, we use that type
      if (res.rooms?.room_type_id) {
        acc[res.rooms.room_type_id] = (acc[res.rooms.room_type_id] || 0) + 1
      }
      return acc
    }, {})

    // 5. Calculate availability
    const { data: roomTypes } = await supabase
      .from('room_types')
      .select('id, name, base_price, capacity')
      .eq('property_id', propertyId)

    const availability = (roomTypes || []).map(rt => {
      const total = totalRoomsByType[rt.id] || 0
      const booked = bookedRoomsByType[rt.id] || 0
      const available = Math.max(0, total - booked)

      return {
        room_type_id: rt.id,
        name: rt.name,
        capacity: rt.capacity,
        base_price: rt.base_price,
        available_count: available
      }
    })

    return NextResponse.json({
      property_id: propertyId,
      start_date: startDate,
      end_date: endDate,
      availability
    })

  } catch (error: any) {
    console.error("Availability API Error:", error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
