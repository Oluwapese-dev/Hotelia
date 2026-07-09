import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { addCharge, closeFolio, addPayment } from '../actions'
import { PrintButton } from '@/components/ui/print-button'

export default async function FolioDetailsPage(
  props: { params: Promise<{ folioId: string }> }
) {
  const params = await props.params;
  const folioId = params.folioId
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: userData } = await supabase
    .from('users')
    .select('role, tenant_id')
    .eq('id', user.id)
    .single()

  const role = userData?.role
  if (role === 'housekeeper') {
    redirect('/dashboard?error=Unauthorized')
  }

  let taxRate = 0
  if (userData?.tenant_id) {
    const { data: tenant } = await supabase
      .from('tenants')
      .select('tax_rate')
      .eq('id', userData.tenant_id)
      .single()
    if (tenant?.tax_rate) {
      taxRate = tenant.tax_rate
    }
  }

  const { data: folio, error } = await supabase
    .from('folios')
    .select(`
      id,
      status,
      created_at,
      reservations (
        id,
        check_in_date,
        check_out_date,
        total_amount,
        guests ( first_name, last_name, email, phone ),
        rooms ( room_number )
      ),
      charges (
        id,
        amount,
        description,
        charge_type,
        created_at
      ),
      payments (
        id,
        amount,
        payment_method,
        reference_number,
        created_at
      )
    `)
    .eq('id', folioId)
    .single()

  if (error || !folio) {
    notFound()
  }

  const guest = folio.reservations?.guests
  const room = folio.reservations?.rooms
  const checkIn = new Date(folio.reservations?.check_in_date).toLocaleDateString()
  const checkOut = new Date(folio.reservations?.check_out_date).toLocaleDateString()
  
  // Base room rate from reservation
  const baseRate = Number(folio.reservations?.total_amount) || 0
  
  // Sort charges by date
  const charges = folio.charges?.sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()) || []
  const totalCharges = charges.reduce((sum: number, charge: any) => sum + Number(charge.amount), 0)

  // Sort payments by date
  const payments = folio.payments?.sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()) || []
  const totalPayments = payments.reduce((sum: number, payment: any) => sum + Number(payment.amount), 0)

  // Calculate taxes based on base rate + charges
  const subtotal = baseRate + totalCharges
  const taxAmount = taxRate ? (subtotal * (taxRate / 100)) : 0
  const outstandingBalance = subtotal + taxAmount - totalPayments

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/dashboard/billing">
            <Button variant="outline" size="sm" className="border-zinc-700 hover:bg-zinc-800 text-zinc-300">
              &larr; Back
            </Button>
          </Link>
          <h1 className="text-3xl font-bold tracking-tight text-white print:text-black">Folio Details</h1>
          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            folio.status === 'open' ? 'bg-blue-500/10 text-blue-500' : 'bg-zinc-500/10 text-zinc-400 print:text-black'
          }`}>
            {folio.status.toUpperCase()}
          </span>
        </div>
        
        <div className="flex items-center space-x-2">
          <PrintButton />
          {folio.status === 'open' && (
          <form action={closeFolio}>
            <input type="hidden" name="folio_id" value={folio.id} />
            <Button type="submit" variant="destructive" className="bg-red-500/10 text-red-500 hover:bg-red-500/20 hover:text-red-400 border border-red-500/20">
              Close Folio
            </Button>
          </form>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Guest Info */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 shadow-sm space-y-4 print:border-none print:shadow-none print:p-0">
          <h3 className="text-lg font-medium text-white border-b border-zinc-800 pb-2 print:text-black print:border-black">Guest Information</h3>
          <div className="space-y-1">
            <p className="text-sm font-medium text-zinc-300 print:text-black">{guest?.first_name} {guest?.last_name}</p>
            <p className="text-sm text-zinc-500 print:text-zinc-800">{guest?.email || 'No email'}</p>
            <p className="text-sm text-zinc-500 print:text-zinc-800">{guest?.phone || 'No phone'}</p>
          </div>
        </div>

        {/* Reservation Info */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 shadow-sm space-y-4 md:col-span-2 print:border-none print:shadow-none print:p-0">
          <h3 className="text-lg font-medium text-white border-b border-zinc-800 pb-2 print:text-black print:border-black">Stay Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-zinc-500 print:text-zinc-800">Room</p>
              <p className="text-sm font-medium text-zinc-300 print:text-black">{room?.room_number ? `Room ${room.room_number}` : 'Unassigned'}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500 print:text-zinc-800">Reservation Total</p>
              <p className="text-sm font-medium text-zinc-300 print:text-black">${baseRate.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500 print:text-zinc-800">Check In</p>
              <p className="text-sm font-medium text-zinc-300 print:text-black">{checkIn}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500 print:text-zinc-800">Check Out</p>
              <p className="text-sm font-medium text-zinc-300 print:text-black">{checkOut}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charges Section */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900 shadow-sm overflow-hidden print:border-none print:shadow-none print:bg-transparent">
        <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/50 print:border-black">
          <h3 className="text-lg font-medium text-white print:text-black">Itemized Charges & Payments</h3>
          <div className="text-xl font-bold text-white print:text-black">
            Outstanding Balance: ${outstandingBalance.toFixed(2)}
          </div>
        </div>
        
        <Table className="print:text-black">
          <TableHeader>
            <TableRow className="border-zinc-800 hover:bg-transparent bg-zinc-950/50 print:border-black print:bg-transparent">
              <TableHead className="text-zinc-400 print:text-black font-bold">Date</TableHead>
              <TableHead className="text-zinc-400 print:text-black font-bold">Description</TableHead>
              <TableHead className="text-zinc-400 print:text-black font-bold">Type</TableHead>
              <TableHead className="text-zinc-400 print:text-black font-bold text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {/* Base Room Rate */}
            <TableRow className="border-zinc-800 hover:bg-zinc-800/50 print:border-black">
              <TableCell className="text-zinc-300 print:text-black">{checkIn}</TableCell>
              <TableCell className="font-medium text-zinc-100 print:text-black">Room Rate (Base Reservation)</TableCell>
              <TableCell>
                <span className="inline-flex items-center rounded-full bg-blue-500/10 px-2 py-0.5 text-xs font-semibold text-blue-500 print:border print:border-black print:text-black">
                  ROOM
                </span>
              </TableCell>
              <TableCell className="text-right text-zinc-300 print:text-black">${baseRate.toFixed(2)}</TableCell>
            </TableRow>

            {/* Additional Charges */}
            {charges.map((charge: any) => (
              <TableRow key={charge.id} className="border-zinc-800 hover:bg-zinc-800/50 print:border-black print:hover:bg-transparent">
                <TableCell className="text-zinc-400 text-sm print:text-black">{new Date(charge.created_at).toLocaleString()}</TableCell>
                <TableCell className="text-zinc-300 font-medium print:text-black">{charge.description}</TableCell>
                <TableCell>
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                    charge.charge_type === 'fnb' ? 'bg-orange-500/10 text-orange-500' :
                    charge.charge_type === 'spa' ? 'bg-teal-500/10 text-teal-500' :
                    'bg-purple-500/10 text-purple-500'
                  } print:bg-transparent print:border print:border-black print:text-black`}>
                    {charge.charge_type.toUpperCase()}
                  </span>
                </TableCell>
                <TableCell className="text-right text-zinc-300 print:text-black">${Number(charge.amount).toFixed(2)}</TableCell>
              </TableRow>
            ))}

            {/* Totals */}
            <TableRow className="border-zinc-800 hover:bg-transparent print:border-black">
              <TableCell colSpan={3} className="text-right font-medium text-zinc-400 print:text-black">Room Base Rate</TableCell>
              <TableCell className="text-right text-zinc-300 print:text-black">${baseRate.toFixed(2)}</TableCell>
            </TableRow>
            <TableRow className="border-zinc-800 hover:bg-transparent print:border-black">
              <TableCell colSpan={3} className="text-right font-medium text-zinc-400 print:text-black">Additional Charges</TableCell>
              <TableCell className="text-right text-zinc-300 print:text-black">${totalCharges.toFixed(2)}</TableCell>
            </TableRow>
            {taxAmount > 0 && (
              <TableRow className="border-zinc-800 hover:bg-transparent print:border-black">
                <TableCell colSpan={3} className="text-right font-medium text-zinc-400 print:text-black">Taxes & Fees ({taxRate}%)</TableCell>
                <TableCell className="text-right text-zinc-300 print:text-black">${taxAmount.toFixed(2)}</TableCell>
              </TableRow>
            )}

            {/* Payments List */}
            {payments.length > 0 && (
              <>
                <TableRow className="border-zinc-800 bg-zinc-950/50 hover:bg-transparent print:border-black">
                  <TableCell colSpan={4} className="font-bold text-zinc-300 print:text-black">Payments Received</TableCell>
                </TableRow>
                {payments.map((payment: any) => (
                  <TableRow key={payment.id} className="border-zinc-800 hover:bg-zinc-800/50 print:border-black print:hover:bg-transparent">
                    <TableCell className="text-zinc-400 text-sm print:text-black">{new Date(payment.created_at).toLocaleString()}</TableCell>
                    <TableCell className="text-zinc-300 font-medium print:text-black">
                      Payment - {payment.payment_method.toUpperCase().replace('_', ' ')}
                      {payment.reference_number && <span className="text-zinc-500 ml-2">({payment.reference_number})</span>}
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center rounded-full bg-green-500/10 px-2 py-0.5 text-xs font-semibold text-green-500 print:border print:border-black print:text-black">
                        PAYMENT
                      </span>
                    </TableCell>
                    <TableCell className="text-right text-green-400 print:text-black">-${Number(payment.amount).toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </>
            )}

            <TableRow className="hover:bg-transparent print:border-none">
              <TableCell colSpan={3} className="text-right font-bold text-white text-lg print:text-black">Outstanding Balance</TableCell>
              <TableCell className="text-right font-bold text-white text-lg print:text-black">${outstandingBalance.toFixed(2)}</TableCell>
            </TableRow>
          </TableBody>
        </Table>

        {/* Add Payment & Charge Forms */}
        {folio.status === 'open' && (
          <div className="grid grid-cols-2 divide-x divide-zinc-800 p-6 bg-zinc-950 border-t border-zinc-800 print:hidden">
            {/* Add Charge */}
            <div className="pr-6">
              <h4 className="text-sm font-medium text-zinc-300 mb-4">Add Manual Charge</h4>
              <form action={addCharge} className="flex flex-col gap-4">
                <input type="hidden" name="folio_id" value={folio.id} />
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs text-zinc-500">Amount ($)</label>
                    <Input name="amount" type="number" step="0.01" placeholder="50.00" required className="bg-zinc-900 border-zinc-800 h-9" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-zinc-500">Type</label>
                    <select name="charge_type" required className="flex h-9 w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-1 text-sm text-zinc-50 focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent">
                      <option value="fnb">Food & Beverage</option>
                      <option value="spa">Spa & Wellness</option>
                      <option value="other">Other Services</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-zinc-500">Description</label>
                  <Input name="description" placeholder="e.g. Minibar - Snacks" required className="bg-zinc-900 border-zinc-800 h-9" />
                </div>
                <Button type="submit" size="sm" variant="secondary" className="w-full">Add Charge</Button>
              </form>
            </div>

            {/* Receive Payment */}
            <div className="pl-6">
              <h4 className="text-sm font-medium text-zinc-300 mb-4">Receive Payment</h4>
              <form action={addPayment} className="flex flex-col gap-4">
                <input type="hidden" name="folio_id" value={folio.id} />
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs text-zinc-500">Amount ($)</label>
                    <Input name="amount" type="number" step="0.01" defaultValue={outstandingBalance > 0 ? outstandingBalance.toFixed(2) : ''} required className="bg-zinc-900 border-zinc-800 h-9" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-zinc-500">Method</label>
                    <select name="payment_method" required className="flex h-9 w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-1 text-sm text-zinc-50 focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent">
                      <option value="credit_card">Credit Card</option>
                      <option value="cash">Cash</option>
                      <option value="bank_transfer">Bank Transfer</option>
                      <option value="cheque">Cheque</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-zinc-500">Ref / Receipt # (Optional)</label>
                  <Input name="reference_number" placeholder="e.g. Auth Code" className="bg-zinc-900 border-zinc-800 h-9" />
                </div>
                <Button type="submit" size="sm" className="w-full bg-green-600 hover:bg-green-700 text-white">Record Payment</Button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
