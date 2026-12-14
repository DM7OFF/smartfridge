import { NextResponse } from "next/server"
import axios from "axios"

const OPEN_FOOD_FACTS_BASE = "https://world.openfoodfacts.org/api/v1"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const barcode = searchParams.get("barcode")

    if (!barcode) {
      return NextResponse.json(
        { error: "Barcode parameter required" },
        { status: 400 }
      )
    }

    // Call Open Food Facts API
    const response = await axios.get(`${OPEN_FOOD_FACTS_BASE}/${barcode}.json`, {
      timeout: 10000,
    })

    const data = response.data

    if (data.status !== 1) {
      // Product not found in Open Food Facts
      return NextResponse.json(
        { error: "Product not found in database", found: false },
        { status: 404 }
      )
    }

    // Extract relevant product information
    const product = data.product

    const result = {
      found: true,
      name: product.product_name || product.translated_product_name || "Unknown Product",
      brand: product.brands || null,
      category: product.categories || null,
      image_url: product.image_small_url || product.image_url || null,
      nutrition: product.nutriments ? {
        calories: product.nutriments.energy_kcal || null,
        fat: product.nutriments.fat_total || null,
        carbs: product.nutriments.carbohydrates || null,
        protein: product.nutriments.protein_total || null,
        sugar: product.nutriments.sugar || null,
        fiber: product.nutriments.fiber || null,
        sodium: product.nutriments.salt || null,
      } : null,
      barcode: data.code,
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error("Error looking up product:", error)
    return NextResponse.json(
      { error: "Failed to lookup product", found: false },
      { status: 500 }
    )
  }
}
