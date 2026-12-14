"use client"

import { useEffect, useState } from "react"
import { useSupabase } from "@/app/supabase/client"
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, BarElement, Title, Tooltip, Legend } from "chart.js"
import "chart.js/auto"

ChartJS.register(CategoryScale, LinearScale, PointElement, BarElement, Title, Tooltip, Legend)

interface ExpirationItem {
  name: string
  expiration_date: string | null
  quantity: number
  location: string
}

export function ExpirationChart() {
  const { supabaseServerClient } = useSupabase()
  const [items, setItems] = useState<ExpirationItem[]>([])
  const [statusCounts, setStatusCounts] = useState<{
    fresh: Array<{ name: string; days: number }>
    expiringSoon: Array<{ name: string; days: number }>
    urgent: Array<{ name: string; days: number }>
    expired: Array<{ name: string; days: number }>
  }>({
    fresh: [],
    expiringSoon: [],
    urgent: [],
    expired: [],
  })

  useEffect(() => {
    async function fetchItems() {
      const { data: { user} } = await supabaseServerClient.auth.getUser()
      if (!user) return

      const { data, error } = await supabaseServerClient
        .from("inventory_items")
        .select(`
          *,
          locations(name)
        `)

      if (error) throw error

      if (data) {
        const today = new Date()
        const fresh: Array<{ name: string; days: number }> = []
        const expiringSoon: Array<{ name: string; days: number }> = []
        const urgent: Array<{ name: string; days: number }> = []
        const expired: Array<{ name: string; days: number }> = []

        data.forEach((item: any) => {
          const name = item.product_name || "Unknown"
          const quantity = item.quantity || 1
          const expDate = item.expiration_date ? new Date(item.expiration_date) : null
          const location = item.locations?.name || "Fridge"

          if (expDate) {
            const diffDays = (expDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)

            if (diffDays <= 0) {
              expired.push({ name, days: Math.max(0, Math.round(diffDays)), quantity, location })
            } else if (diffDays <= 2) {
              urgent.push({ name, days: Math.round(diffDays), quantity, location })
            } else if (diffDays <= 7) {
              expiringSoon.push({ name, days: Math.round(diffDays), quantity, location })
            } else {
              fresh.push({ name, days: Math.round(diffDays), quantity, location })
            }
          }
        })

        setItems([
          ...expiringSoon.map(i => i.name),
          ...urgent.map(i => i.name),
          ...expired.map(i => i.name),
        ])

        setStatusCounts({
          fresh,
          expiringSoon,
          urgent,
          expired,
        })
      }
    }

    fetchItems()
  }, [supabaseServerClient])

  // Get color for status
  const getStatusColor = (status: keyof typeof statusCounts) => {
    switch (status) {
      case "fresh": return "#22c55e" // green-500
      case "expiringSoon": return "#f59e0b" // yellow-500
      case "urgent": return "#ef4444" // red-500
      case "expired": return "#dc2626" // red-600
      default: return "#6b7280"
    }
  }

  const getStatusLabel = (status: keyof typeof statusCounts) => {
    switch (status) {
      case "fresh": return "Fresh"
      case "expiringSoon": return "Expiring Soon"
      case "urgent": return "Urgent"
      case "expired": return "Expired"
      default: return "Unknown"
    }
  }

  // Render only if we have data
  if (items.length === 0) {
    return (
      <div className="card p-6 text-center">
        <p className="text-gray-500">No items in fridge yet</p>
      </div>
    )
  }

  return (
    <div className="card p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">
        Expiration Status
      </h2>
      <div className="flex flex-wrap gap-2">
        <span className="badge-fresh">Fresh</span>
        <span className="badge-expiring">Expiring Soon</span>
        <span className="badge-urgent">Urgent</span>
        <span className="badge-expired">Expired</span>
      </div>
      <canvas id="expirationChart" width="400" height="200"/>
    </div>
  )
}

// Initialize chart after component mounts
useEffect(() => {
  const chartEl = document.getElementById("expirationChart")
  if (chartEl) {
    new Chart(chartEl, {
      type: "bar",
      data: {
        labels: Object.values(statusCounts).flat().map(item => item.name),
        datasets: [
          {
            label: "Fresh",
            data: Object.values(statusCounts).flat().filter(
              (item, index, array) =>
              // This is a simplified approach - in production would track by status
              true
            ),
            backgroundColor: "#22c55e",
          },
        ],
      },
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              color: "#6b7280",
            },
          },
        },
        plugins: {
          legend: { display: false },
          title: { display: true, text: "Expiration Status Distribution" },
        },
      },
    })
  }
}, [])
