import { NextResponse } from "next/server"
import { createServerClient } from "@/app/supabase/client"
import { OpenAI } from "openai"

export async function POST(request: Request) {
  try {
    const { supabaseServerClient } = createServerClient()
    const body = await request.json()

    const {
      items,
      diet,
      mealType,
    } = body

    const { data: { user} } = await supabaseServerClient.auth.getUser()
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    // Build the prompt for OpenAI
    const itemsContext = items
      .map((item: any, index: number) => {
        const status = item.expiration_date
          ? getExpirationStatus(new Date(item.expiration_date))
          : "unknown"

        return `
Item ${index + 1}: ${item.product_name}
- Quantity: ${item.quantity || 1}
- Expiration: ${item.expiration_date || "not set"} (${status})
- ${item.brand ? `Brand: ${item.brand}` : ""}
`.trim()
      })
      .join("\n")

    const prompt = `
You are a recipe generator for a smart fridge application. The user has the following ingredients in their fridge.

${itemsContext}

${diet ? `Dietary preference: ${diet}` : ""}
${mealType ? `Meal type: ${mealType}` : ""}

Please generate a recipe that:
1. Uses as many of these ingredients as possible
2. Prioritizes ingredients that are expiring soon (Urgent or Expiring Soon status)
3. Returns a JSON object with the following structure:
{
  "title": "Recipe Title",
  "ingredients": [
    {"name": "ingredient name", "amount": "amount", "used": true}
  ],
  "steps": ["step 1", "step 2", ...],
  "missing_ingredients": ["list of ingredients needed but not available"]
}

Make the recipe practical and edible. Do not include any reasoning or extra text - only return valid JSON.
`.trim()

    // Call OpenAI
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    })

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 1000,
    })

    const recipeText = completion.choices[0]?.message?.content || "{}"

    // Try to parse the JSON response
    let recipe
    try {
      recipe = JSON.parse(recipeText)
    } catch {
      // Fallback if JSON parsing fails
      recipe = {
        title: "Recipe",
        ingredients: items.map((item: any) => ({
          name: item.product_name,
          amount: `${item.quantity || 1} ${getUnit(item.product_name)}`,
          used: true,
        })),
        steps: ["Combine all ingredients and serve."],
        missing_ingredients: [],
      }
    }

    return NextResponse.json(recipe)
  } catch (error) {
    console.error("Error generating recipe:", error)
    return NextResponse.json(
      { error: "Failed to generate recipe" },
      { status: 500 }
    )
  }
}

// Helper function to determine expiration status
function getExpirationStatus(expirationDate: Date): string {
  const today = new Date()
  const diffDays = (expirationDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)

  if (diffDays <= 0) return "Expired"
  if (diffDays <= 2) return "Urgent"
  if (diffDays <= 7) return "Expiring Soon"
  return "Fresh"
}

// Helper to get unit for ingredient
function getUnit(productName: string): string {
  const lower = productName.toLowerCase()
  if (lower.includes("milk") || lower.includes("cream")) return "cup"
  if (lower.includes("flour") || lower.includes("sugar")) return "cup"
  if (lower.includes("meat") || lower.includes("chicken") || lower.includes("beef")) return "lb"
  if (lower.includes("egg")) return "pcs"
  return "units"
}
