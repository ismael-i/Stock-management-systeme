import { createBrowserClient } from "@supabase/ssr"

export function createClient() {
  return createBrowserClient(process.env.NEXT_PUBLIC_DATASUPABASE_URL!, process.env.NEXT_PUBLIC_DATASUPABASE_ANON_KEY!)
}
