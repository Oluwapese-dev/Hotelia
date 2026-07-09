'use client'

import { Button } from "@/components/ui/button"
import { changeRoomStatus } from "./actions"
import { useTransition } from "react"
import { Loader2 } from "lucide-react"

export function StatusButton({ roomId, status, currentStatus }: { roomId: string, status: string, currentStatus: string }) {
  const [isPending, startTransition] = useTransition()

  // Don't show button if already in this status
  if (currentStatus === status) return null

  const getLabel = () => {
    switch (status) {
      case 'clean': return 'Mark Clean'
      case 'dirty': return 'Mark Dirty'
      case 'maintenance': return 'Needs Repair'
      default: return status
    }
  }

  const getVariant = () => {
    switch (status) {
      case 'clean': return 'outline'
      case 'dirty': return 'outline'
      case 'maintenance': return 'outline'
      default: return 'outline'
    }
  }

  return (
    <Button 
      variant={getVariant()} 
      size="sm" 
      onClick={() => startTransition(() => changeRoomStatus(roomId, status))}
      disabled={isPending}
      className={`text-xs h-7 ${
        status === 'clean' ? 'hover:bg-green-500 hover:text-white border-green-500/20 text-green-500' :
        status === 'dirty' ? 'hover:bg-red-500 hover:text-white border-red-500/20 text-red-500' :
        'hover:bg-yellow-500 hover:text-white border-yellow-500/20 text-yellow-500'
      }`}
    >
      {isPending ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : null}
      {getLabel()}
    </Button>
  )
}
