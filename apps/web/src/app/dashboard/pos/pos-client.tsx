'use client'

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle, CheckCircle2, ShoppingCart, Plus, Minus, Trash2, CreditCard } from "lucide-react"
import { getOutlets, getOutletItems, postCartToFolio, postOutletCharge } from './actions'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"

export function POSClient({ occupiedRooms, recentCharges }: { occupiedRooms: any[], recentCharges: any[] }) {
  const [outlets, setOutlets] = useState<any[]>([])
  const [selectedOutlet, setSelectedOutlet] = useState<string>('')
  const [items, setItems] = useState<any[]>([])
  const [cart, setCart] = useState<any[]>([])
  const [selectedRoom, setSelectedRoom] = useState<string>('')
  
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    getOutlets().then(data => {
      setOutlets(data)
      if (data.length > 0) {
        setSelectedOutlet(data[0].id)
      }
    })
  }, [])

  useEffect(() => {
    if (selectedOutlet) {
      getOutletItems(selectedOutlet).then(data => setItems(data))
    }
  }, [selectedOutlet])

  const addToCart = (item: any) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id)
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i)
      }
      return [...prev, { ...item, quantity: 1 }]
    })
  }

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(0, item.quantity + delta)
        return { ...item, quantity: newQty }
      }
      return item
    }).filter(item => item.quantity > 0))
  }

  const handleCheckoutToRoom = async () => {
    if (!selectedRoom) {
      setError("Please select a room to post charges to.")
      return
    }
    if (cart.length === 0) return

    setIsSubmitting(true)
    setError(null)
    setSuccess(null)

    const res = await postCartToFolio(selectedRoom, cart)
    if (res.success) {
      setSuccess("Successfully posted charges to room folio.")
      setCart([])
      setSelectedRoom('')
    } else {
      setError(res.error || "Failed to post charges.")
    }
    setIsSubmitting(false)
  }

  const handleImmediatePayment = async () => {
    // For now, this just clears the cart and shows success, simulating an immediate payment terminal.
    // In a real system, this would integrate with Stripe Terminal or record a cash payment.
    if (cart.length === 0) return
    setIsSubmitting(true)
    // Simulate API delay
    await new Promise(r => setTimeout(r, 500))
    setSuccess("Immediate payment captured successfully. Receipt printed.")
    setCart([])
    setIsSubmitting(false)
  }

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)

  return (
    <div className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="border-green-500 text-green-500 bg-green-500/10">
          <CheckCircle2 className="h-4 w-4" />
          <AlertTitle>Success</AlertTitle>
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="pos" className="w-full">
        <TabsList className="mb-4 bg-zinc-900 border border-zinc-800">
          <TabsTrigger value="pos" className="data-[state=active]:bg-indigo-600 data-[state=active]:text-white">POS Register</TabsTrigger>
          <TabsTrigger value="manual" className="data-[state=active]:bg-indigo-600 data-[state=active]:text-white">Manual Charge</TabsTrigger>
        </TabsList>

        <TabsContent value="pos" className="m-0">
          <div className="grid md:grid-cols-3 gap-6">
            {/* Left side: Outlets and Items */}
            <div className="md:col-span-2 space-y-4">
              <div className="flex space-x-2 overflow-x-auto pb-2">
                {outlets.map(outlet => (
                  <Button
                    key={outlet.id}
                    variant={selectedOutlet === outlet.id ? 'default' : 'outline'}
                    onClick={() => setSelectedOutlet(outlet.id)}
                    className={selectedOutlet === outlet.id ? 'bg-orange-600 hover:bg-orange-700 text-white border-none' : 'border-zinc-800 text-zinc-300'}
                  >
                    {outlet.name}
                  </Button>
                ))}
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                {items.length === 0 ? (
                  <div className="col-span-full py-12 text-center text-zinc-500 bg-zinc-900/50 rounded-lg border border-zinc-800 border-dashed">
                    No items available in this outlet.
                  </div>
                ) : (
                  items.map(item => (
                    <button
                      key={item.id}
                      onClick={() => addToCart(item)}
                      className="flex flex-col text-left p-4 rounded-xl border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 hover:border-orange-500/50 transition-colors h-32 justify-between group"
                    >
                      <span className="font-medium text-zinc-200 group-hover:text-white line-clamp-2">{item.name}</span>
                      <div className="flex justify-between items-center w-full mt-2">
                        <span className="text-orange-400 font-bold">${Number(item.price).toFixed(2)}</span>
                        <Plus className="h-4 w-4 text-zinc-500 group-hover:text-orange-400" />
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Right side: Cart */}
            <div className="md:col-span-1">
              <div className="rounded-xl border border-zinc-800 bg-zinc-900 flex flex-col h-[calc(100vh-16rem)] sticky top-6">
                <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/50 rounded-t-xl">
                  <h2 className="font-semibold text-white flex items-center">
                    <ShoppingCart className="mr-2 h-5 w-5 text-orange-400" />
                    Current Order
                  </h2>
                  <span className="bg-zinc-800 text-zinc-300 text-xs px-2 py-1 rounded-full font-medium">
                    {cart.reduce((sum, item) => sum + item.quantity, 0)} items
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {cart.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-zinc-500 space-y-2">
                      <ShoppingCart className="h-8 w-8 opacity-20" />
                      <p className="text-sm">Cart is empty</p>
                    </div>
                  ) : (
                    cart.map(item => (
                      <div key={item.id} className="flex items-center justify-between bg-zinc-950 p-2 rounded-lg border border-zinc-800">
                        <div className="flex-1 min-w-0 pr-2">
                          <p className="text-sm font-medium text-zinc-200 truncate">{item.name}</p>
                          <p className="text-xs text-zinc-500">${Number(item.price).toFixed(2)}</p>
                        </div>
                        <div className="flex items-center space-x-2 shrink-0 bg-zinc-900 rounded-md p-1 border border-zinc-800">
                          <button onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:text-white text-zinc-400 transition-colors rounded hover:bg-zinc-800">
                            {item.quantity === 1 ? <Trash2 className="h-3 w-3 text-red-400" /> : <Minus className="h-3 w-3" />}
                          </button>
                          <span className="text-sm font-medium w-4 text-center text-white">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:text-white text-zinc-400 transition-colors rounded hover:bg-zinc-800">
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="p-4 border-t border-zinc-800 bg-zinc-950/80 rounded-b-xl space-y-4">
                  <div className="flex justify-between items-center text-lg font-bold text-white mb-2">
                    <span>Total</span>
                    <span className="text-orange-400">${cartTotal.toFixed(2)}</span>
                  </div>

                  <div className="space-y-3">
                    <Select value={selectedRoom} onValueChange={setSelectedRoom}>
                      <SelectTrigger className="w-full bg-zinc-900 border-zinc-800">
                        <SelectValue placeholder="Select Guest Room..." />
                      </SelectTrigger>
                      <SelectContent className="bg-zinc-900 border-zinc-800">
                        {occupiedRooms?.map((room: any) => (
                          <SelectItem key={room.id} value={room.id} className="text-zinc-200 focus:bg-indigo-600 focus:text-white">
                            Room {room.room_number} - {room.reservations[0].guests?.first_name} {room.reservations[0].guests?.last_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Button 
                      onClick={handleCheckoutToRoom} 
                      disabled={isSubmitting || cart.length === 0 || !selectedRoom}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
                    >
                      {isSubmitting ? 'Posting...' : 'Post to Room Folio'}
                    </Button>
                    
                    <div className="relative py-2">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-zinc-800" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-zinc-950 px-2 text-zinc-500">Or</span>
                      </div>
                    </div>

                    <Button 
                      onClick={handleImmediatePayment} 
                      disabled={isSubmitting || cart.length === 0}
                      variant="outline"
                      className="w-full border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-white"
                    >
                      <CreditCard className="mr-2 h-4 w-4" />
                      Immediate Payment
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="manual" className="m-0">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 shadow-sm max-w-xl">
            <h2 className="text-xl font-semibold text-white mb-6">Manual Folio Charge</h2>
            <form action={postOutletCharge} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Select Room</label>
                <select 
                  name="room_id" 
                  required
                  className="flex h-10 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- Choose Occupied Room --</option>
                  {occupiedRooms?.map((room: any) => (
                    <option key={room.id} value={room.id}>
                      Room {room.room_number} - {room.reservations[0].guests?.first_name} {room.reservations[0].guests?.last_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Department / Type</label>
                <select 
                  name="charge_type" 
                  required
                  className="flex h-10 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="fnb">Food & Beverage</option>
                  <option value="spa">Spa & Wellness</option>
                  <option value="other">Other Services</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Amount ($)</label>
                <Input 
                  name="amount" 
                  type="number" 
                  step="0.01" 
                  placeholder="0.00"
                  required 
                  className="bg-zinc-950 border-zinc-800"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Description</label>
                <Input 
                  name="description" 
                  placeholder="e.g. Custom service"
                  required 
                  className="bg-zinc-950 border-zinc-800"
                />
              </div>

              <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white mt-4">
                Post Custom Charge
              </Button>
            </form>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
