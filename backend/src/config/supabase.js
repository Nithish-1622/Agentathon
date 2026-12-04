const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const path = require('path');

// Load backend/.env explicitly (works whether launched from root or backend/)
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.SUPABASE_URL ||
  'https://hkdbxkoydrclzzhjmumc.supabase.co';

const SUPABASE_KEY =
  process.env.SUPABASE_SECRET_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.SUPABASE_PUBLISHABLE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  'sb_publishable_YLPx_iIS-IFxqbpF2cYMDA_T8GdjuWG';

let supabase = null;

try {
  supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: {
      persistSession: false,
    },
  });
  console.log('Supabase client initialized for URL:', SUPABASE_URL);
} catch (err) {
  console.error('Error initializing Supabase client:', err);
}

module.exports = {
  supabase,
  SUPABASE_URL,
};
