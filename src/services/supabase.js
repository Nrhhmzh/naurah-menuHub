
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const isValidSupabaseUrl = (() => {
  if (!supabaseUrl) return false

  try {
    const { protocol } = new URL(supabaseUrl)
    return protocol === 'http:' || protocol === 'https:'
  } catch {
    return false
  }
})()

export const isSupabaseConfigured = Boolean(isValidSupabaseUrl && supabaseKey);
export const supabase = isSupabaseConfigured ? createClient(supabaseUrl, supabaseKey) : null;
