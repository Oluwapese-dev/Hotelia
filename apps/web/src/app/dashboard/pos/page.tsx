import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { UtensilsCrossed } from "lucide-react"
import { POSClient } from './pos-client'

export default async function POSPage(props: { searchParams?: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const searchParams = await props.searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get current tenant's in-house rooms
  const { data: userData } = await supabase
    .from('users')
    .select('tenant_id')
    .eq('id', user.id)
    .single()

  const { data: occupiedRooms } = await supabase
    .from('rooms')
    .select(`
      id,
      room_number,
      reservations!inner (
        id,
        status,
        guests ( first_name, last_name )
      )
    `)
    .eq('property_id', (
        await supabase.from('properties').select('id').eq('tenant_id', userData?.tenant_id).limit(1).single()
    ).data?.id || '')
    .eq('reservations.status', 'checked_in')
    .order('room_number')

  // Get recent outlet charges for today
  const today = new Date().toISOString().split('T')[0]
  
  const { data: recentCharges } = await supabase
    .from('charges')
    .select(`
      id,
      amount,
      description,
      charge_type,
      created_at,
      folios!inner (
        reservations!inner (
          rooms ( room_number ),
          guests ( first_name, last_name )
        )
      )
    `)
    .in('charge_type', ['fnb', 'spa', 'other'])
    .gte('created_at', today)
    .order('created_at', { ascending: false })
    .limit(10)

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center">
          <UtensilsCrossed className="mr-3 h-8 w-8 text-orange-400" />
          Point of Sale (Outlets)
        </h1>
        <p className="text-zinc-400 mt-1">Manage restaurant, spa, and amenity orders. Post charges to guest folios or capture immediate payment.</p>
      </div>

      <POSClient occupiedRooms={occupiedRooms || []} recentCharges={recentCharges || []} />
    </div>
  )
}
