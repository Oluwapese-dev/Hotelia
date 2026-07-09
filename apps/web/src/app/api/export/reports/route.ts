import { createClient } from '@/utils/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return new NextResponse('Unauthorized', { status: 401 })
  }

  // RBAC
  const { data: userData } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  const isManagerOrAbove = ['super_admin', 'hotel_owner', 'manager'].includes(userData?.role || '')

  if (!isManagerOrAbove) {
    return new NextResponse('Unauthorized', { status: 403 })
  }

  const { data: reservations } = await supabase
    .from('reservations')
    .select(`
      id,
      check_in_date,
      check_out_date,
      total_amount,
      status,
      guests ( first_name, last_name, email ),
      rooms ( room_number )
    `)
    .order('check_in_date', { ascending: false })

  if (!reservations) {
    return new NextResponse('No data', { status: 404 })
  }

  // Create CSV String
  let csv = 'Reservation ID,Check In,Check Out,Guest Name,Guest Email,Room Number,Status,Total Amount\n'
  
  reservations.forEach((res: any) => {
    const guestName = `"${res.guests?.first_name || ''} ${res.guests?.last_name || ''}"`
    const guestEmail = `"${res.guests?.email || ''}"`
    const roomNumber = `"${res.rooms?.room_number || 'Unassigned'}"`
    
    csv += `${res.id},${res.check_in_date},${res.check_out_date},${guestName},${guestEmail},${roomNumber},${res.status},${res.total_amount}\n`
  })

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename="hotelia_revenue_report.csv"'
    }
  })
}
