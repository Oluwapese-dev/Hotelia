import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { CheckCircle2, BedDouble, Users, CreditCard, ShieldCheck } from "lucide-react"

export default async function Home() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // If already logged in, skip the marketing page and go straight to the app
  if (user) {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-black text-zinc-50 font-sans selection:bg-primary/30">
      {/* Navigation */}
      <nav className="flex items-center justify-between p-6 max-w-7xl mx-auto border-b border-white/10">
        <div className="flex items-center space-x-2">
          <div className="bg-primary text-primary-foreground p-1.5 rounded-lg">
            <BedDouble className="h-5 w-5" />
          </div>
          <span className="font-bold text-xl tracking-tight">Hotelia</span>
        </div>
        <div className="flex items-center space-x-4">
          <Link href="/login" className="text-sm font-medium text-zinc-300 hover:text-white transition-colors">
            Sign In
          </Link>
          <Link href="/login">
            <Button className="bg-white text-black hover:bg-zinc-200 font-semibold rounded-full px-6">
              Start Free Trial
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 py-24 md:py-32 flex flex-col items-center text-center">
        <div className="inline-flex items-center rounded-full border border-zinc-800 bg-zinc-900/50 px-3 py-1 text-sm text-zinc-300 mb-8">
          <span className="flex h-2 w-2 rounded-full bg-green-500 mr-2 animate-pulse"></span>
          Hotelia 2.0 is now live
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent max-w-4xl">
          The property management system you'll actually love.
        </h1>
        
        <p className="text-xl text-zinc-400 max-w-2xl mb-12">
          Everything you need to run your boutique hotel, vacation rental, or bed and breakfast. Say goodbye to clunky 90s software.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
          <Link href="/login">
            <Button size="lg" className="w-full sm:w-auto bg-white text-black hover:bg-zinc-200 font-semibold rounded-full px-8 h-14 text-lg">
              Get Started for Free
            </Button>
          </Link>
          <Button size="lg" variant="outline" className="w-full sm:w-auto border-zinc-700 text-white hover:bg-zinc-800 rounded-full px-8 h-14 text-lg">
            Book a Demo
          </Button>
        </div>

        {/* Product UI Preview Mockup */}
        <div className="mt-20 w-full rounded-2xl border border-zinc-800 bg-zinc-950 p-2 shadow-2xl relative">
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent z-10 rounded-2xl"></div>
          <div className="rounded-xl border border-zinc-800/50 bg-zinc-900 overflow-hidden relative">
            <div className="h-8 bg-zinc-950 border-b border-zinc-800 flex items-center px-4 space-x-2">
              <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
              <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
            </div>
            {/* Fake Dashboard */}
            <div className="p-8 grid grid-cols-4 gap-6 opacity-70">
              <div className="col-span-1 space-y-4">
                <div className="h-8 w-24 bg-zinc-800 rounded"></div>
                <div className="h-4 w-full bg-zinc-800/50 rounded"></div>
                <div className="h-4 w-3/4 bg-zinc-800/50 rounded"></div>
                <div className="h-4 w-5/6 bg-zinc-800/50 rounded"></div>
              </div>
              <div className="col-span-3 grid grid-cols-3 gap-4">
                <div className="h-32 bg-zinc-800 rounded-xl"></div>
                <div className="h-32 bg-zinc-800 rounded-xl"></div>
                <div className="h-32 bg-zinc-800 rounded-xl"></div>
                <div className="col-span-3 h-64 bg-zinc-800 rounded-xl mt-4"></div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Features Grid */}
      <section className="border-t border-zinc-900 bg-black py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-white mb-4">Powerful features, beautifully designed.</h2>
            <p className="text-zinc-400 text-lg">Everything from housekeeping to automated billing in one platform.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8 hover:bg-zinc-900 transition-colors">
              <div className="bg-blue-500/10 text-blue-500 w-12 h-12 rounded-xl flex items-center justify-center mb-6">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Enterprise RBAC</h3>
              <p className="text-zinc-400 leading-relaxed">
                Granular role-based access control. Housekeepers only see their tasks, receptionists manage bookings, and owners see everything.
              </p>
            </div>

            <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8 hover:bg-zinc-900 transition-colors">
              <div className="bg-green-500/10 text-green-500 w-12 h-12 rounded-xl flex items-center justify-center mb-6">
                <CreditCard className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Automated Folios</h3>
              <p className="text-zinc-400 leading-relaxed">
                Reservations automatically generate billing folios. Easily add ad-hoc charges for room service, spa, or minibar usage.
              </p>
            </div>

            <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8 hover:bg-zinc-900 transition-colors">
              <div className="bg-purple-500/10 text-purple-500 w-12 h-12 rounded-xl flex items-center justify-center mb-6">
                <Users className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Guest CRM</h3>
              <p className="text-zinc-400 leading-relaxed">
                Build deep relationships with your guests. Track preferences, VIP status, and booking history in a centralized directory.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="border-t border-zinc-900 bg-zinc-950 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-white mb-4">Simple, transparent pricing.</h2>
            <p className="text-zinc-400 text-lg">No hidden fees or complex tiered limits. Just one flat rate to manage your property.</p>
          </div>

          <div className="max-w-md mx-auto bg-black border border-zinc-800 rounded-3xl p-8 shadow-2xl">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-bold text-white">Hotelia Pro</h3>
              <span className="bg-zinc-800 text-xs font-semibold px-3 py-1 rounded-full text-zinc-300">Most Popular</span>
            </div>
            
            <div className="mb-8">
              <span className="text-5xl font-extrabold text-white">$99</span>
              <span className="text-zinc-500 font-medium">/month</span>
            </div>

            <ul className="space-y-4 mb-8">
              <li className="flex items-center text-zinc-300">
                <CheckCircle2 className="h-5 w-5 mr-3 text-white" /> Unlimited Properties
              </li>
              <li className="flex items-center text-zinc-300">
                <CheckCircle2 className="h-5 w-5 mr-3 text-white" /> Unlimited Staff Accounts
              </li>
              <li className="flex items-center text-zinc-300">
                <CheckCircle2 className="h-5 w-5 mr-3 text-white" /> Visual Tape Chart
              </li>
              <li className="flex items-center text-zinc-300">
                <CheckCircle2 className="h-5 w-5 mr-3 text-white" /> Audit Logging
              </li>
            </ul>

            <Link href="/login">
              <Button className="w-full bg-white text-black hover:bg-zinc-200 font-bold rounded-xl h-12 text-md">
                Start 14-Day Free Trial
              </Button>
            </Link>
            <p className="text-center text-xs text-zinc-500 mt-4">No credit card required to start.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-900 bg-black py-12 text-center text-sm text-zinc-500">
        <div className="flex items-center justify-center space-x-2 mb-4">
          <BedDouble className="h-4 w-4" />
          <span className="font-bold tracking-tight text-zinc-300">Hotelia</span>
        </div>
        <p>&copy; {new Date().getFullYear()} Hotelia Inc. All rights reserved.</p>
      </footer>
    </div>
  )
}
