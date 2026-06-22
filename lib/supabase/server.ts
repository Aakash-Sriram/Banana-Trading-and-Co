import { createClient } from '@supabase/supabase-js';

// ==============================================
// Supabase Client — Server (Service Role)
// ==============================================
// Uses the service role key. BYPASSES Row Level Security.
// ONLY use in server actions and API routes.
// NEVER expose this client to the browser.

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);
