import { createBrowserClient, createServerClient } from '@supabase/ssr'
import { Database } from '@/types/database'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// Check if we have valid Supabase credentials
const hasValidCredentials = supabaseUrl && supabaseAnonKey && 
  !supabaseUrl.includes('placeholder') && 
  !supabaseAnonKey.includes('placeholder')

// Browser client for client-side operations
export const supabase = hasValidCredentials 
  ? createBrowserClient<Database>(supabaseUrl, supabaseAnonKey)
  : null

// Server-side client with service role key (for admin operations)
export function createSupabaseAdmin() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
  
  if (!hasValidCredentials || !serviceRoleKey || serviceRoleKey.includes('placeholder')) {
    return null
  }
  
  return createServerClient<Database>(
    supabaseUrl,
    serviceRoleKey,
    {
      cookies: {
        getAll: () => [],
        setAll: () => {},
      },
    }
  )
}

// Helper to check if Supabase is configured
export const isSupabaseConfigured = hasValidCredentials

