import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { CheckCircle2, BedDouble, Calendar, User, ArrowRight } from "lucide-react"

export default async function BookingSuccessPage(props: { searchParams?: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const searchParams = await props.searchParams
  const reservationId = searchParams?.id as string
  const email = searchParams?.email as string

  return (
    <div className="max-w-3xl mx-auto px-6 py-24 text-center">
      <div className="mb-8 flex justify-center">
        <div className="h-24 w-24 bg-green-500/10 rounded-full flex items-center justify-center">
          <CheckCircle2 className="h-12 w-12 text-green-500" />
        </div>
      </div>
      
      <h1 className="text-4xl font-bold text-white mb-4">Booking Confirmed!</h1>
      <p className="text-xl text-zinc-400 mb-12">
        Thank you for choosing Grand Hotel. Your reservation has been successfully confirmed.
      </p>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 max-w-xl mx-auto text-left mb-12 shadow-xl">
        <div className="flex items-center justify-between mb-8 pb-8 border-b border-zinc-800">
          <div>
            <p className="text-sm font-semibold text-zinc-500 uppercase tracking-wider mb-1">Reservation ID</p>
            <p className="text-2xl font-mono text-white font-bold">{reservationId?.split('-')[0] || '123456'}</p>
          </div>
          <div className="h-12 w-12 bg-indigo-500/20 rounded-xl flex items-center justify-center">
            <BedDouble className="h-6 w-6 text-indigo-400" />
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center gap-4 text-zinc-300">
            <User className="h-5 w-5 text-zinc-500" />
            <span>A confirmation email has been sent to <strong className="text-white">{email}</strong></span>
          </div>
          <div className="flex items-center gap-4 text-zinc-300">
            <Calendar className="h-5 w-5 text-zinc-500" />
            <span>You can modify your booking anytime through our Guest Portal.</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <Link href="/guest">
          <Button className="h-14 px-8 text-lg font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl w-full sm:w-auto flex items-center gap-2">
            Go to Guest Portal <ArrowRight className="h-5 w-5" />
          </Button>
        </Link>
        <Link href="/">
          <Button variant="outline" className="h-14 px-8 text-lg font-bold border-zinc-700 text-white hover:bg-zinc-800 rounded-xl w-full sm:w-auto">
            Return to Homepage
          </Button>
        </Link>
      </div>
    </div>
  )
}
