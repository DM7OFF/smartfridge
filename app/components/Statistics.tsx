"use client"

import { useEffect, useState } from "react"
import { useSupabase } from "@/app/supabase/client"

interface StatCardProps {
  title: string
  value: string | number
  subtitle: string
  bgColor: string
  icon: React.ReactNode
}

export function Statistics() {
  const { supabaseServerClient } = useSupabase()
  const [stats, setStats] = useState({
    totalItems: 0,
    expiringSoon: 0,
    urgent: 0,
    expired: 0,
  })

  useEffect(() => {
    async function fetchStats() {
      const { data: { user} } = await supabaseServerClient.auth.getUser()
      if (!user) return

      // Fetch all inventory items for the user
      const { data, error } = await supabaseServerClient
        .from("inventory_items")
        .select("*")

      if (error) throw error

      if (data) {
        const total = data.length
        const today = new Date()

        const statusCounts = data.reduce(
          (acc: { fresh: number; expiringSoon: number; urgent: number; expired: number }, item) => {
            const expDate = item.expiration_date
              ? new Date(item.expiration_date)
              : null

            if (expDate) {
              const diffDays = (expDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)

              if (diffDays <= 0) {
                acc.expired++
              } else if (diffDays <= 2) {
                acc.urgent++
              } else if (diffDays <= 7) {
                acc.expiringSoon++
              } else {
                acc.fresh++
              }
            } else {
              acc.fresh++
            }

            return acc
          },
          { fresh: 0, expiringSoon: 0, urgent: 0, expired: 0 }
        )

        setStats({
          totalItems: total,
          expiringSoon: statusCounts.expiringSoon,
          urgent: statusCounts.urgent,
          expired: statusCounts.expired,
        })
      }
    }

    fetchStats()
  }, [supabaseServerClient])

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* Total Items Card */}
      <div className="card">
        <div className="p-4 border-l-4 border-soft-green">
          <div className="text-2xl font-bold text-gray-900">{stats.totalItems}</div>
          <div className="text-sm text-gray-500">Total Items</div>
        </div>
      </div>

      {/* Expiring Soon Card */}
      <div className="card">
        <div className="p-4 border-l-4 border-yellow-400">
          <div className="text-2xl font-bold text-yellow-600">{stats.expiringSoon}</div>
          <div className="text-sm text-yellow-400">Expiring Soon</div>
        </div>
      </div>

      {/* Urgent Card */}
      <div className="card">
        <div className="p-4 border-l-4 border-orange-400">
          <div className="text-2xl font-bold text-orange-600">{stats.urgent}</div>
          <div className="text-sm text-orange-400">Urgent</div>
        </div>
      </div>

      {/* Expired Card */}
      <div className="card">
        <div className="p-4 border-l-4 border-red-400">
          <div className="text-2xl font-bold text-red-600">{stats.expired}</div>
          <div className="text-sm text-red-400">Expired</div>
        </div>
      </div>
    </div>
  )
}
