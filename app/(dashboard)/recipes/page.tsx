"use client"

import { notFound, useParams } from "next/navigation"
import { useEffect, useState } from "react"
import { useSupabase } from "@/app/supabase/client"
import { Button } from "@/components/Button"
import { useSWRConfig } from "swr"

export default function RecipesPage() {
  const { supabaseServerClient } = useSupabase()
  const { data: user } = useSupabase()
  if (!user) notFound()

  const [inventoryItems, setInventoryItems] = useState<any[]>([])
  const [diet, setDiet] = useState<string>("")
  const [mealType, setMealType] = useState<string>("")
  const [loading, setLoading] = useState(false)
  const [recipe, setRecipe] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  // Fetch inventory items
  useEffect(() => {
    async function fetchItems() {
      const { data, error } = await supabaseServerClient
        .from("inventory_items")
        .select("*")

      if (error) throw error

      if (data) {
        setInventoryItems(data)
      }
    }

    fetchItems()
  }, [supabaseServerClient])

  // Generate recipe
  const generateRecipe = async () => {
    if (!inventoryItems.length) {
      setError("Please add items to your fridge first")
      return
    }

    setLoading(true)
    setError(null)

    try {
      const { data } = await fetch("/api/recipes/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: inventoryItems,
          diet,
          mealType,
        }),
      })

      const result = await data.json()
      setRecipe(result)
    } catch (err) {
      console.error("Error generating recipe:", err)
      setError("Failed to generate recipe. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            AI Recipe Generator
          </h1>
          <p className="text-gray-600 mt-1">
            Generate recipes based on your current fridge inventory
          </p>
        </header>

        {/* Filter Controls */}
        <div className="card mb-6 p-4">
          <form className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Dietary Preference
              </label>
              <select
                value={diet}
                onChange={(e) => setDiet(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-soft-green"
              >
                <option value="">Any</option>
                <option value="vegetarian">Vegetarian</option>
                <option value="vegan">Vegan</option>
                <option value="gluten-free">Gluten-Free</option>
                <option value="dairy-free">Dairy-Free</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Meal Type
              </label>
              <select
                value={mealType}
                onChange={(e) => setMealType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-soft-green"
              >
                <option value="">Any</option>
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="dinner">Dinner</option>
                <option value="snack">Snack</option>
              </select>
            </div>
          </form>
        </div>

        {/* Inventory Summary */}
        <div className="card mb-6 p-4">
          <h3 className="text-sm font-medium text-gray-600 mb-2">
            Available Ingredients
          </h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            {inventoryItems.slice(0, 8).map((item: any) => (
              <div
                key={item.id}
                className="p-2 bg-white rounded border border-gray-200"
              >
                <span className="font-medium text-gray-900">
                  {item.product_name}
                </span>
                {item.quantity && (
                  <span className="text-gray-500 ml-2">×{item.quantity}</span>
                )}
              </div>
            ))}
          </div>
          {inventoryItems.length > 8 && (
            <div className="text-xs text-gray-500 mt-1">
              +{inventoryItems.length - 8} more items
            </div>
          )}
        </div>

        {/* Generate Button */}
        <div className="mb-6">
          <Button
            variant="primary"
            onClick={generateRecipe}
            disabled={loading}
            startIcon={
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 mr-2"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M13 2L18 7l-5 5-5-5 1.4 1.4z"></path>
                <path d="M18 7H5m13 7a4 4 0 0 0-8 0"></path>
              </svg>
            }
          >
            {loading ? "Generating..." : "Generate Recipe"}
          </Button>
        </div>

        {/* Recipe Result */}
        {recipe && (
          <div className="card p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {recipe.title}
            </h2>

            <div className="grid grid-cols-1 gap-4">
              {/* Ingredients */}
              <div>
                <h3 className="text-sm font-medium text-gray-600 mb-2">
                  Ingredients
                </h3>
                <ul className="space-y-1 text-sm">
                  {recipe.ingredients?.map((ing: any, index: number) => (
                    <li key={index} className="flex items-start">
                      <span className="w-8 text-mono">
                        {ing.amount || ""}
                      </span>
                      <div className="flex-1">
                        <span className="font-medium text-gray-900">
                          {ing.name}
                        </span>
                        {ing.used !== false && (
                          <span className="text-xs text-gray-400 ml-2">
                            ✓ Used
                          </span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Missing Ingredients */}
              {recipe.missing_ingredients?.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-gray-600 mb-2">
                    Missing Ingredients
                  </h3>
                  <ul className="space-y-1 text-sm text-red-600">
                    {recipe.missing_ingredients.map((name: string, index: number) => (
                      <li key={index}>{name}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Steps */}
              <div>
                <h3 className="text-sm font-medium text-gray-600 mb-2">
                  Preparation Steps
                </h3>
                <ol className="list-decimal list-inside space-y-1 text-sm">
                  {recipe.steps?.map((step: string, index: number) => (
                    <li key={index}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="card p-4 text-red-600 mb-6">
            {error}
          </div>
        )}
      </div>
    </main>
  )
}
