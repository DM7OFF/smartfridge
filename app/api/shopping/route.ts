import { NextResponse } from "next/server"
import { createServerClient } from "@/app/supabase/client"
import type { Database } from "@/types/supabase"

export async function GET(request: Request) {
  try {
    const { supabaseServerClient } = createServerClient()
    const { searchParams } = new URL(request.url)
    const purchased = searchParams.get("purchased")

    const { data: { user} } = await supabaseServerClient.auth.getUser()
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    let query = supabaseServerClient
      .from("shopping_list")
      .select("*")
      .eq("user_id", user.id)

    if (purchased !== undefined) {
      query = query.eq("purchased", purchased === "true")
    }

    const { data, error } = await query.order("added_at", { ascending: false })

    if (error) throw error

    return NextResponse.json(data)
  } catch (error) {
    console.error("Error fetching shopping list:", error)
    return NextResponse.json(
      { error: "Failed to fetch shopping list" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const { supabaseServerClient } = createServerClient()
    const body = await request.json()

    const { name, quantity = 1 } = body

    const { data: { user} } = await supabaseServerClient.auth.getUser()
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { data, error } = await supabaseServerClient
      .from("shopping_list")
      .insert({
        user_id: user.id,
        name,
        quantity,
        purchased: false,
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json(data, { status: 201 })
  } catch (error) {
    console.error("Error adding to shopping list:", error)
    return NextResponse.json(
      { error: "Failed to add item to shopping list" },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request) {
  try {
    const { supabaseServerClient } = createServerClient()
    const body = await request.json()

    const { id, purchased } = body

    if (!id) {
      return NextResponse.json(
        { error: "Item ID required" },
        { status: 400 }
      )
    }

    const { data: { user} } = await supabaseServerClient.auth.getUser()
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { data, error } = await supabaseServerClient
      .from("shopping_list")
      .update({ purchased })
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json(data)
  } catch (error) {
    console.error("Error updating shopping item:", error)
    return NextResponse.json(
      { error: "Failed to update shopping item" },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  try {
    const { supabaseServerClient } = createServerClient()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json(
        { error: "Item ID required" },
        { status: 400 }
      )
    }

    const { data: { user} } = await supabaseServerClient.auth.getUser()
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { error } = await supabaseServerClient
      .from("shopping_list")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting shopping item:", error)
    return NextResponse.json(
      { error: "Failed to delete shopping item" },
      { status: 500 }
    )
  }
}
