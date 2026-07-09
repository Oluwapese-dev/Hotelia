import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { updateProfileDetails, updateEmail, updatePassword } from './actions'

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string; error?: string }>
}) {
  const supabase = await createClient()
  
  // Get the auth user
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  // Get the public user details
  const { data: publicUser } = await supabase
    .from('users')
    .select('first_name, last_name, role')
    .eq('id', user.id)
    .single()

  // Ensure searchParams is awaited since in Next.js 15+ it's a promise
  const params = await searchParams

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Profile</h1>
        <p className="text-zinc-400 mt-2">Manage your account settings and preferences.</p>
      </div>

      {params?.error && (
        <div className="bg-red-500/10 text-red-500 p-4 rounded-md border border-red-500/20">
          {params.error}
        </div>
      )}

      {params?.message && (
        <div className="bg-emerald-500/10 text-emerald-500 p-4 rounded-md border border-emerald-500/20">
          {params.message}
        </div>
      )}

      <div className="grid gap-6">
        <Card className="border-zinc-800 bg-zinc-900/50 text-zinc-100 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription className="text-zinc-400">
              Update your basic profile details.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={updateProfileDetails} className="space-y-4 max-w-md">
              <div className="space-y-2">
                <Label htmlFor="first_name">First Name</Label>
                <Input 
                  id="first_name" 
                  name="first_name" 
                  defaultValue={publicUser?.first_name || ''} 
                  className="bg-zinc-950 border-zinc-800"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="last_name">Last Name</Label>
                <Input 
                  id="last_name" 
                  name="last_name" 
                  defaultValue={publicUser?.last_name || ''} 
                  className="bg-zinc-950 border-zinc-800"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Input 
                  id="role" 
                  value={publicUser?.role?.replace('_', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()) || ''} 
                  disabled
                  className="bg-zinc-950/50 border-zinc-800 text-zinc-500 cursor-not-allowed"
                />
                <p className="text-xs text-zinc-500">Contact your administrator to change your role.</p>
              </div>

              <Button type="submit" className="bg-white text-black hover:bg-zinc-200">
                Save Changes
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="border-zinc-800 bg-zinc-900/50 text-zinc-100 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Email Address</CardTitle>
            <CardDescription className="text-zinc-400">
              Update the email address used for login.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={updateEmail} className="space-y-4 max-w-md">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input 
                  id="email" 
                  name="email" 
                  type="email"
                  defaultValue={user.email || ''} 
                  required
                  className="bg-zinc-950 border-zinc-800"
                />
              </div>
              <Button type="submit" variant="secondary" className="bg-zinc-800 text-white hover:bg-zinc-700">
                Update Email
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="border-zinc-800 bg-zinc-900/50 text-zinc-100 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Change Password</CardTitle>
            <CardDescription className="text-zinc-400">
              Update your account password.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={updatePassword} className="space-y-4 max-w-md">
              <div className="space-y-2">
                <Label htmlFor="password">New Password</Label>
                <Input 
                  id="password" 
                  name="password" 
                  type="password"
                  required
                  minLength={6}
                  className="bg-zinc-950 border-zinc-800"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm_password">Confirm New Password</Label>
                <Input 
                  id="confirm_password" 
                  name="confirm_password" 
                  type="password"
                  required
                  minLength={6}
                  className="bg-zinc-950 border-zinc-800"
                />
              </div>
              <Button type="submit" variant="secondary" className="bg-zinc-800 text-white hover:bg-zinc-700">
                Update Password
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
