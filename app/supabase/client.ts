import { createBrowserClient, createServerClient, type DefaultSession } from "@supabase/ssr"
import { type Database } from "@/types/supabase"
import { cookies } from "next/headers"

// Extend DefaultSession to include user role
declare module "@supabase/ssr" {
  interface SessionData {
    user?: DefaultSession["session"] & {
      user: {
        id: string
        email?: string | null
      }
    }
  }
}

export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

  // Browser client
  const browserClient = createBrowserClient<Database>(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        get(name: string) {
          return document.cookie?.match(new RegExp(`(^|; )${name}=([^;]+)`))?.[2]
        },
        set(name: string, value: string, options: any) {
          document.cookie = `${name}=${value};${options?.path ? `path=${options.path}` : ""};${options?.expires ? `expires=${options.expires.toUTCString()}` : ""};${options?.secure ? "secure" : ""};${options?.sameSite ? `sameSite=${options.sameSite}` : ""}`
        },
        remove(name: string, options: any) {
          document.cookie = `${name}=;path=/;max-age=0;expires=Thu, 01 Jan 1970 00:00:00 GMT${options?.secure ? ";" : ""}${options?.sameSite ? `sameSite=${options.sameSite}` : ""}`
        },
      },
    }
  )

  // Server client (for SSR)
  const serverClient = createServerClient<Database>(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        get(name: string) {
          return cookies().get(name)?.value
        },
        set(name: string, value: string, options: any) {
          cookies().set(name, value, options)
        },
        remove(name: string, options: any) {
          cookies().set(name, value, options)
        },
      },
    }
  )

  return { browserClient, serverClient }
}
