import { NextResponse } from "next/server"
import { createServerClient } from "../../supabase/client"
import { OpenAI } from "openai"

export async function POST(request: Request) {
  try {
    const { supabaseServerClient } = createServerClient()
    // ... rest of the function