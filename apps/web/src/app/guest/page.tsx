import { redirect } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { UserCircle, KeyRound, AlertCircle } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default async function GuestLoginPage(props: { searchParams?: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const searchParams = await props.searchParams
  const error = searchParams?.error as string | undefined

  // Server action to handle guest login
  async function handleGuestLogin(formData: FormData) {
    'use server'
    const reservationId = formData.get('reservation_id') as string
    const email = formData.get('email') as string
    
    // We pass the parameters to the dynamic route, which will validate them
    // since we can't easily query public unauthenticated data without RPC,
    // we'll just redirect to the portal and let the portal validate it using our Service Role or RPC.
    
    redirect(`/guest/${reservationId}?email=${encodeURIComponent(email)}`)
  }

  return (
    <div className="max-w-md mx-auto px-6 py-24 sm:py-32">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-indigo-500/10 mb-6">
          <UserCircle className="h-8 w-8 text-indigo-400" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-3">Guest Portal</h1>
        <p className="text-zinc-400">Enter your booking details to manage your reservation, view your folio, and order services.</p>
      </div>

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <form action={handleGuestLogin} className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 shadow-xl">
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-400 flex items-center gap-2">
              <KeyRound className="h-4 w-4" /> Booking Reference (ID)
            </label>
            <Input 
              name="reservation_id" 
              placeholder="e.g. 123e4567-e89b..." 
              required 
              className="bg-zinc-950 border-zinc-800 text-white h-12" 
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-400 flex items-center gap-2">
              <UserCircle className="h-4 w-4" /> Email Address
            </label>
            <Input 
              name="email" 
              type="email" 
              placeholder="The email used to book" 
              required 
              className="bg-zinc-950 border-zinc-800 text-white h-12" 
            />
          </div>

          <Button type="submit" className="w-full h-14 text-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl mt-4">
            Access My Booking
          </Button>
        </div>
      </form>
    </div>
  )
}
