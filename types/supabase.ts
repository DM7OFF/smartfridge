type PublicSchema = {
  categories: {
    id: string
    name: string
    created_at: string
  }
  locations: {
    id: string
    name: string
    created_at: string
  }
  inventory_items: {
    id: string
    user_id: string
    product_name: string
    brand: string | null
    category_id: string | null
    location_id: string
    quantity: number
    image_url: string | null
    nutrition: {
      calories: number | null
      fat: number | null
      carbs: number | null
      protein: number | null
      sugar: number | null
      fiber: number | null
      sodium: number | null
    } | null
    barcode: string | null
    expiration_date: string | null
    added_at: string
    updated_at: string
  }
  shopping_list: {
    id: string
    user_id: string
    name: string
    quantity: number
    purchased: boolean
    added_at: string
  }
  profiles: {
    id: string
    email: string | null
    full_name: string | null
    created_at: string
  }
}

export type { PublicSchema }
