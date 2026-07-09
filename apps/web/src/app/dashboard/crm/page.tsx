import { getGuests, getLoyaltyTiers, addLoyaltyTier, deleteLoyaltyTier } from './actions'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus, Trash2, Award } from 'lucide-react'
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)
}
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export default async function CRMPage() {
  const guests = await getGuests()
  const tiers = await getLoyaltyTiers()

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Guest CRM & Loyalty</h2>
      </div>

      <Tabs defaultValue="guests" className="space-y-4">
        <TabsList>
          <TabsTrigger value="guests">Guest Directory</TabsTrigger>
          <TabsTrigger value="tiers">Loyalty Tiers</TabsTrigger>
        </TabsList>

        <TabsContent value="guests" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Guest Directory</CardTitle>
              <CardDescription>
                View your guests, their lifetime spend, and loyalty points.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50 border-b">
                    <tr className="text-left font-medium">
                      <th className="p-4">Name</th>
                      <th className="p-4">Email</th>
                      <th className="p-4 text-right">Lifetime Spend</th>
                      <th className="p-4 text-right">Loyalty Points</th>
                      <th className="p-4">Tier</th>
                    </tr>
                  </thead>
                  <tbody>
                    {guests?.map((guest: any) => {
                      const lifetimeSpend = guest.reservations?.reduce((sum: number, res: any) => sum + (res.total_amount || 0), 0) || 0
                      
                      return (
                        <tr key={guest.id} className="border-b last:border-0">
                          <td className="p-4 font-medium">{guest.first_name} {guest.last_name}</td>
                          <td className="p-4 text-muted-foreground">{guest.email || 'N/A'}</td>
                          <td className="p-4 text-right font-medium">{formatCurrency(lifetimeSpend)}</td>
                          <td className="p-4 text-right">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary">
                              {guest.loyalty_points || 0} pts
                            </span>
                          </td>
                          <td className="p-4">
                            {guest.loyalty_tiers ? (
                              <span className="inline-flex items-center gap-1 text-sm font-medium">
                                <Award className="w-4 h-4 text-amber-500" />
                                {guest.loyalty_tiers.name}
                              </span>
                            ) : (
                              <span className="text-muted-foreground text-sm">None</span>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                    {(!guests || guests.length === 0) && (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-muted-foreground">
                          No guests found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tiers" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Configure Loyalty Tiers</CardTitle>
                <CardDescription>
                  Create tiers to automatically reward returning guests.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form action={addLoyaltyTier} className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Tier Name (e.g. Gold)</Label>
                    <Input id="name" name="name" required />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="min_points">Minimum Points Required</Label>
                    <Input id="min_points" name="min_points" type="number" required />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="discount_percentage">Discount Percentage (%)</Label>
                    <Input id="discount_percentage" name="discount_percentage" type="number" step="0.01" required />
                  </div>
                  <Button type="submit" className="w-full">
                    <Plus className="mr-2 h-4 w-4" /> Add Tier
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Active Tiers</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {tiers?.map((tier) => (
                    <div key={tier.id} className="flex items-center justify-between p-4 border rounded-lg bg-card">
                      <div>
                        <div className="font-semibold flex items-center gap-2">
                          <Award className="w-4 h-4 text-amber-500" />
                          {tier.name}
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">
                          Requires {tier.min_points} points &bull; {tier.discount_percentage}% discount
                        </div>
                      </div>
                      <form action={deleteLoyaltyTier.bind(null, tier.id)}>
                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </form>
                    </div>
                  ))}
                  {(!tiers || tiers.length === 0) && (
                    <div className="p-4 border border-dashed rounded-lg text-center text-muted-foreground">
                      No loyalty tiers configured yet.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
