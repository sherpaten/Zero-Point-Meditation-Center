import { createClient } from '@supabase/supabase-js';
import { createRecoveryLatch, recoveryTokenFromHash } from './passwordRecovery.js';

export const recoveryLatch = createRecoveryLatch(typeof window === 'undefined' ? null : recoveryTokenFromHash(window.location.hash));

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase =
  supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey)
    : null;

export const isSupabaseConfigured = Boolean(supabase);


if (supabase) supabase.auth.onAuthStateChange((event, session) => recoveryLatch.observe(event, session));
