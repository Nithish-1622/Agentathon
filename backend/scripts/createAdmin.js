import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

function getArg(name) {
  const prefix = `--${name}=`;
  const found = process.argv.find((a) => a.startsWith(prefix));
  return found ? found.slice(prefix.length) : '';
}

async function main() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment.');
    process.exit(1);
  }

  const email = (getArg('email') || process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = getArg('password') || process.env.ADMIN_PASSWORD || '';
  const fullName = (getArg('name') || process.env.ADMIN_FULL_NAME || 'Agentathon Organizer').trim();
  const role = (getArg('role') || 'ADMIN').toUpperCase();

  if (!email || !password || password.length < 8) {
    console.error('Usage: node scripts/createAdmin.js --email=admin@example.com --password=StrongPassword123! --name="Organizer" [--role=ADMIN|SUPER_ADMIN]');
    process.exit(1);
  }

  if (role !== 'ADMIN' && role !== 'SUPER_ADMIN') {
    console.error('Role must be ADMIN or SUPER_ADMIN.');
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: userList, error: listErr } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (listErr) {
    console.error('Failed to list Supabase Auth users:', listErr.message);
    process.exit(1);
  }

  let user = userList.users.find((u) => (u.email || '').toLowerCase() === email);
  if (!user) {
    const { data: created, error: createErr } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });
    if (createErr || !created?.user) {
      console.error('Failed to create Supabase Auth user:', createErr?.message);
      process.exit(1);
    }
    user = created.user;
    console.log(`Created Supabase Auth user: ${user.id} (${email})`);
  } else {
    console.log(`Found existing Supabase Auth user: ${user.id} (${email})`);
  }

  const { error: profileErr } = await supabase.from('admin_profiles').upsert(
    {
      id: user.id,
      full_name: fullName,
      role,
      is_active: true,
    },
    { onConflict: 'id' }
  );

  if (profileErr) {
    console.error('Failed to upsert admin_profiles:', profileErr.message);
    process.exit(1);
  }

  console.log(`Admin profile activated for ${email} with role ${role}.`);
}

main().catch((err) => {
  console.error('Unexpected error creating admin:', err);
  process.exit(1);
});
