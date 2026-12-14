"use client"

import { useState } from "react"
import { useSupabase } from "@/app/supabase/client"
import { BarcodeScanner } from "@/components/BarcodeScanner"
import { Button } from "@/components/Button"

export default function FridgePage() {
  const { supabaseServerClient } = useSupabase()
  const [scanning, setScanning] = useState(false)
  const [barcodeResult, setBarcodeResult] = useState<string | null>(null)
  const navigate = useNavigate()
  const [items, setItems] = useState<any[]>([])
  const [locations, setLocations] = useState<string[]>(["fridge", "freezer", "pantry"])

  // Handle successful barcode scan
  const handleScan = async (barcode: string) => {
    setBarcodeResult(barcode)

    try {
      // Look up product from Open Food Facts
      const lookupRes = await fetch(
        `/api/products/lookup?barcode=${barcode}`
      )
      const product = await lookupRes.json()

      if (product.found) {
        // Pre-fill the add item form with product data
        setScanning(false)
        // Navigate to add item page with pre-filled data
        navigate("/fridge/add", {
          state: {
            productData: {
              product_name: product.name,
              brand: product.brand,
              category: product.category,
              image_url: product.image_url,
            },
          },
        })
      } else {
        // Product not found - show manual entry
        setScanning(false)
        setBarcodeResult(barcode)
        // Could show a modal for manual entry
        window.alert("Product not found. Please enter details manually.")
      }
    } catch (error) {
      console.error("Error looking up product:", error)
      setScanning(false)
      window.alert("Error looking up product. Please try again.")
    }
  }

  // Fetch inventory items
  useEffect(() => {
    async function fetchItems() {
      const { data: { user} } = await supabaseServerClient.auth.getUser()
      if (!user) return

      const { data, error } = await supabaseServerClient
        .from("inventory_items")
        .select(`
          *,
          categories:name,
          locations(name)
        `)

      if (error) throw error

      if (data) {
        setItems(data)
      }
    }

    fetchItems()
  }, [supabaseServerClient])

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-4">
        {/* Header with Scan Button */}
        <header className="mb-6 flex flex-col sm:flex-row items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              My Fridge
            </h1>
            <p className="text-gray-600">
              {items.length} items stored
            </p>
          </div>

          {/* Scan Button */}
          <Button
            variant="primary"
            onClick={() => setScanning(true)}
            startIcon={
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="18" y="5" width="11" height="20" rx="2" ry="2" />
                <polygon points="15 3 21 7 21 21 15 15 10 21 5 21 18 7" />
              </svg>
            }
          >
            Scan Barcode
          </Button>
        </header>

        {/* Barcode Scanner Modal */}
        {scanning && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50">
            <BarcodeScanner
              onScan={handleScan}
              onCancel={() => setScanning(false)}
            />
          </div>
        )}

        {/* Inventory Items Grid */}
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

              <p className="text-xs text-gray-500 line-clamp-1">
                {item.brand ? `Brand: ${item.brand}` : ""}
              </p>

              <div className="mt-2 flex items-center justify-between">
                <span className="text-xs text-gray-500">
                  {item.location_id}
                </span>

                <div className="flex items-center gap-2">
                  {/* Expiration Status Badge */}
                  {item.expiration_date && (
                    <span
                      className={`badge-${getExpirationStatus(
                        new Date(item.expiration_date)
                      )}`}>
                      {getExpirationStatus(
                        new Date(item.expiration_date)
                      )}
                    </span>
                  )}

                  {/* Quantity */}
                  <span className="text-xs text-gray-500">
                    Qty: {item.quantity || 1}
                  </span>
                </div>
              </div>

              <div className="mt-3 flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => editItem(item)}
                  startIcon={<EditIcon />}
                >
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => deleteItem(item.id)}
                  startIcon={<DeleteIcon />}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Add Item Modal (simplified - would be a proper modal in production) */}
        {scanning && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50">
            <div className="absolute top-1/2 left-1/2 transform -translate-1/2 p-6 rounded-lg border bg-white shadow-xl max-w-sm w-full">
              <h3 className="text-xl font-bold mb-4">Add Item Manually</h3>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Product Name</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-soft-green"
                  placeholder="e.g., Milk, Eggs, Chicken"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Brand (optional)</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-soft-green"
                  placeholder="e.g., Organic, BrandName"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Quantity</label>
                <input
                  type="number"
                  min="1"
                  value="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-soft-green"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Expiration Date</label>
                <input
                  type="date"
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-soft-green"
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium mb-1">Category</label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-soft-green"
                >
                  <option value="fruits_vegetables">Fruits & Vegetables</option>
                  <option value="meat_seafood">Meat & Seafood</option>
                  <option value="dairy">Dairy</option>
                  <option value="drinks">Drinks</option>
                  <option value="sauces_condiments">Sauces & Condiments</option>
                  <option value="leftovers">Leftovers</option>
                  <option value="other_groceries">Other Groceries</option>
                </select>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={() => setScanning(false)}
                  variant="secondary"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => submitNewItem()}
                  variant="primary"
                >
                  Add Item
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}

// Helper function for expiration status
function getExpirationStatus(date: Date): string {
  const today = new Date()
  const diffDays = (date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)

  if (diffDays <= 0) return "expired"
  if (diffDays <= 2) return "urgent"
  if (diffDays <= 7) return "expiring"
  return "fresh"
}

// Placeholder functions - would be implemented properly
function editItem() {}
function deleteItem() {}
function submitNewItem() {}

// SVG icons - defined as constants to avoid inline JSX issues
const EditIcon = (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-4 w-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.1 2.1 0 0 1 3 3.5L4.7 18.9L2 8" />
  </svg>
)

const DeleteIcon = (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-4 w-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M18 6L6 18M6 6l12 12" />
  </svg>
)
