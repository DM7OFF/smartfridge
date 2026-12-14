import { NextResponse } from "next/server"
import { createServerClient } from "@/app/supabase/client"
import type { Database } from "@/types/supabase"

export async function GET(request: Request) {
  try {
    const { supabaseServerClient } = createServerClient()
    const { searchParams } = new URL(request.url)
    const location = searchParams.get("location") || "fridge"
    const category = searchParams.get("category")

    const { data, error } = await supabaseServerClient
      .from("inventory_items")
      .select(`
        *,
        categories:categories (
          name
        ),
        locations:locations (
          name
        )
      `)
      .eq("location_id", location)
      .order("added_at", { ascending: false })

    if (error) throw error

    // Filter by category if specified
    let items = data
    if (category) {
      items = items.filter((item: any) => item.categories?.name === category)
    }

    return NextResponse.json(items)
  } catch (error) {
    console.error("Error fetching inventory:", error)
    return NextResponse.json(
      { error: "Failed to fetch inventory" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const { supabaseServerClient } = createServerClient()
    const body = await request.json()

    const {
      product_name,
      brand,
      category_id,
      location_id,
      quantity = 1,
      image_url,
      nutrition,
      barcode,
      expiration_date,
    } = body

    const { data: { user} } = await supabaseServerClient.auth.getUser()
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { data, error } = await supabaseServerClient
      .from("inventory_items")
      .insert({
        user_id: user.id,
        product_name,
        brand,
        category_id,
        location_id,
        quantity,
        image_url,
        nutrition,
        barcode,
        expiration_date,
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json(data, { status: 201 })
  } catch (error) {
    console.error("Error creating inventory item:", error)
    return NextResponse.json(
      { error: "Failed to create inventory item" },
      { status: 500 }
    )
  }
}

export async function PUT(request: Request) {
  try {
    const { supabaseServerClient } = createServerClient()
    const body = await request.json()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json(
        { error: "Item ID required" },
        { status: 400 }
      )
    }

    const {
      quantity,
      expiration_date,
    } = body

    const { data, error } = await supabaseServerClient
      .from("inventory_items")
      .update({
        quantity,
        expiration_date,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json(data)
  } catch (error) {
    console.error("Error updating inventory item:", error)
    return NextResponse.json(
      { error: "Failed to update inventory item" },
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

    const { error } = await supabaseServerClient
      .from("inventory_items")
      .delete()
      .eq("id", id)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting inventory item:", error)
    return NextResponse.json(
      { error: "Failed to delete inventory item" },
      { status: 500 }
    )
  }
}
