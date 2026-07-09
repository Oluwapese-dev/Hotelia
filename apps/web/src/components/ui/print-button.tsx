'use client'

import { Button } from "@/components/ui/button"
import { Printer } from "lucide-react"

export function PrintButton() {
  return (
    <Button 
      onClick={() => window.print()} 
      variant="outline" 
      className="border-zinc-700 hover:bg-zinc-800 text-zinc-300 print:hidden"
    >
      <Printer className="mr-2 h-4 w-4" /> Print Invoice
    </Button>
  )
}
