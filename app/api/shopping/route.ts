import { NextResponse } from "next/server"
import { createServerClient } from "../../supabase/client"
import type { Database } from "@/types/supabase"

export async function GET(request: Request) {
  try {
    const { supabaseServerClient } = createServerClient()
    // ...