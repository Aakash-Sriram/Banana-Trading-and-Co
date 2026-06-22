import { createClient } from '@supabase/supabase-js';

// ==============================================
// Supabase Client — Browser (Public)
// ==============================================
// Uses the anon key. Subject to Row Level Security.
// Safe to use in client components.

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
