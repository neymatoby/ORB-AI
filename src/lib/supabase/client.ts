import { createBrowserClient } from "@supabase/ssr";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export function isSupabaseReady(): boolean {
  try {
    if (!SUPABASE_URL || SUPABASE_URL.includes("your_supabase")) return false;
    if (!SUPABASE_ANON_KEY || SUPABASE_ANON_KEY.includes("your_supabase")) return false;
    new URL(SUPABASE_URL);
    return true;
  } catch {
    return false;
  }
}

export const createClient = () => {
  if (!isSupabaseReady()) {
    // Return a stub client so pages don't crash in dev without Supabase configured
    return {
      auth: {
        signInWithPassword: async () => ({ error: { message: "Supabase not configured. Add your URL and anon key to .env.local" } }),
        signOut: async () => ({}),
        getUser: async () => ({ data: { user: null } }),
      },
    } as any;
  }
  return createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);
};
