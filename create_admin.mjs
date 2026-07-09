import { createClient } from '@supabase/supabase-js';

// Setup Supabase Client
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dolubyeksdnxdhdcfqvs.supabase.co';
// Replace this with your actual Service Role Key from the Supabase Dashboard -> Project Settings -> API
const SUPABASE_SERVICE_ROLE_KEY = 'YOUR_SERVICE_ROLE_KEY_HERE';

if (SUPABASE_SERVICE_ROLE_KEY === 'YOUR_SERVICE_ROLE_KEY_HERE') {
  console.error("Please edit create_admin.mjs and replace YOUR_SERVICE_ROLE_KEY_HERE with your actual Supabase Service Role Key.");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false }
});

async function makeSuperAdmin() {
  const email = 'admin@hotelia.com';
  const password = 'password123';
  const tenantId = '00000000-0000-0000-0000-000000000001';

  console.log(`Setting up super admin profile for ${email}...`);

  // 1. Create or get user in auth.users
  const { data: userData, error: authError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  let userId;
  if (authError && authError.message.includes('already been registered')) {
    console.log('User already exists in auth.users, fetching ID...');
    const { data: usersData, error: listError } = await supabase.auth.admin.listUsers();
    if (listError) throw listError;
    const user = usersData.users.find(u => u.email === email);
    userId = user.id;
  } else if (authError) {
    throw authError;
  } else {
    userId = userData.user.id;
    console.log('Created user in auth.users:', userId);
  }

  // 2. Insert into public.users with super_admin role
  const { error: dbError } = await supabase
    .from('users')
    .upsert({
      id: userId,
      tenant_id: tenantId,
      role: 'super_admin',
      first_name: 'Admin',
      last_name: 'User'
    });

  if (dbError) throw dbError;

  console.log('Successfully made admin@hotelia.com the default super admin!');
}

makeSuperAdmin().catch(console.error);
