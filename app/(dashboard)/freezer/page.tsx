"use client"

import { notFound } from "next/navigation"
import { useEffect, useState } from "react"
import { useSupabase } from "@/app/supabase/client"
import { Button } from "@/components/Button"

export default function FreezerPage() {
  const { supabaseServerClient } = useSupabase()
  const [items, setItems] = useState<any[]>([])

  useEffect(() => {
    async function fetchItems() {
      const { data: { user} } = await supabaseServerClient.auth.getUser()
      if (!user) return

      const { data, error } = await supabaseServerClient
        .from("inventory_items")
        .select(`
          *,
          categories:name
        `)
        .eq("location_id", "freezer")

      if (error) throw error

      if (data) {
        setItems(data)
      }
    }

    fetchItems()
  }, [supabaseServerClient])

  if (!items.length) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="card p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Freezer</h2>
          <p className="text-gray-500">
            No items in freezer yet. Add items using the scan button or manual entry.
          </p>
          <Button
            variant="primary"
            onClick={() => window.location.href = "/dashboard/fridge"}
          >
            Go to Fridge
          </Button>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Freezer</h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item: any) => (
            <div
              key={item.id}
              className="card p-4 hover:shadow-lg transition-shadow"
            >
              {item.image_url && (
                <img
                  src={item.image_url}
                  alt={item.product_name}
                  className="w-full h-40 object-cover rounded-md mb-3"
                />
              )}

              <h3 className="text-sm font-medium text-gray-900 line-clamp-2">
                {item.product_name}
              </h3>

              <p className="text-xs text-gray-500">
                Qty: {item.quantity || 1}
              </p>

              <div className="mt-2 flex items-center gap-2">
                <span className={`badge-${getExpirationStatus(
                  new Date(item.expiration_date)
                )}`}>
                  {getExpirationStatus(
                    new Date(item.expiration_date)
                  )}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}

function getExpirationStatus(date: Date): string {
  const today = new Date()
  const diffDays = (date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)

  if (diffDays <= 0) return "expired"
  if (diffDays <= 2) return "urgent"
  if (diffDays <= 7) return "expiring"
  return "fresh"
}
