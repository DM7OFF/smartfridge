import { notFound, useParams } from "next/navigation"
import { useEffect, useState } from "react"
import { useSupabase } from "@/app/supabase/client"
import { Button } from "@/components/Button"

export default function ShoppingListPage() {
  const { supabaseServerClient } = useSupabase()
  const [items, setItems] = useState<any[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchItems() {
      const { data: { user} } = await supabaseServerClient.auth.getUser()
      if (!user) return

      const { data, error: fetchError } = await supabaseServerClient
        .from("shopping_list")
        .select("*")
        .order("added_at", { ascending: false })

      if (fetchError) throw fetchError

      if (data) {
        setItems(data)
      }
    }

    fetchItems()
  }, [supabaseServerClient])

  const addItem = async (name: string, quantity: number = 1) => {
    try {
      const { error } = await supabaseServerClient
        .from("shopping_list")
        .insert({
          user_id: (await supabaseServerClient.auth.getUser()).data?.user?.id || "",
          name,
          quantity,
          purchased: false,
        })

      if (error) throw error
      fetchItems()
    } catch (err) {
      console.error("Error adding item:", err)
      setError("Failed to add item to shopping list")
    }
  }

  const togglePurchase = async (id: string) => {
    try {
      const { error } = await supabaseServerClient
        .from("shopping_list")
        .update({ purchased: !items.find((i: any) => i.id === id)?.purchased })
        .eq("id", id)

      if (error) throw error
      fetchItems()
    } catch (err) {
      console.error("Error updating item:", err)
    }
  }

  const deleteItem = async (id: string) => {
    try {
      const { error } = await supabaseServerClient
        .from("shopping_list")
        .delete()
        .eq("id", id)

      if (error) throw error
      fetchItems()
    } catch (err) {
      console.error("Error deleting item:", err)
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Shopping List
          </h1>
          <p className="text-gray-600 mt-1">
            Items to purchase
          </p>
        </header>

        {/* Stats */}
        <div className="card mb-6 p-4">
          <div className="flex justify-between items-center">
            <span>Total Items</span>
            <span className="text-2xl font-bold">{items.length}</span>
          </div>
          <div>
            <span>Purchased</span>
            <span className="text-gray-400">{items.filter((i: any) => i.purchased).length}</span>
          </div>
        </div>

        {/* Items List */}
        {items.length === 0 ? (
          <div className="card p-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">No items yet</h2>
            <p className="text-gray-500">
              Add items manually or from recipes
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {items.map((item: any) => (
              <div
                key={item.id}
                className={`card p-3 ${
                  item.purchased ? "bg-green-50" : "bg-white"
                } border-${item.purchased ? "green-200" : "transparent"} rounded-lg`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900">
                    {item.name}
                  </span>
                  <span className="text-xs text-gray-500">
                    Qty: {item.quantity}
                  </span>
                </div>

                {/* Purchase toggle */}
                <div className="mt-2">
                  <Button
                    size="sm"
                    variant={item.purchased ? "secondary" : "primary"}
                    onClick={() => togglePurchase(item.id)}
                  >
                    {item.purchased ? "Mark as Unpurchased" : "Mark as Purchased"}
                  </Button>
                </div>

                {/* Delete button */}
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => deleteItem(item.id)}
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>
        )}

        {/* Add New Item Form */}
        <div className="card p-4 mt-6">
          <h3 className="text-sm font-medium text-gray-600 mb-3">Add Item</h3>
          <form
            onSubmit={e => {
              e.preventDefault()
              const formData = new FormData(e.target as HTMLFormElement)
              const name = formData.get("name") as string
              const quantity = parseInt(formData.get("quantity") as string) || 1
              if (name) {
                addItem(name, quantity)
              }
            }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Item Name
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-soft-green"
                  placeholder="e.g., Milk, Eggs, Chicken"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Quantity
                </label>
                <input
                  type="number"
                  name="quantity"
                  min="1"
                  value="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-soft-green"
                />
              </div>
            </div>
            <div className="mt-4">
              <Button type="submit" variant="primary">
                Add Item
              </Button>
            </div>
          </form>
        </div>
      </div>
    </main>
  )
}
