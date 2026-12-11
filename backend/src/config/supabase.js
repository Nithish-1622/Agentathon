import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

let adminClient = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

let anonClient = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

export function getSupabaseAdmin() {
  return adminClient;
}

export function getSupabaseAnon() {
  return anonClient;
}

export function setSupabaseClientsForTesting({ admin, anon } = {}) {
  if (admin) adminClient = admin;
  if (anon) anonClient = anon;
}
