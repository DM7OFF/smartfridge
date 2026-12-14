"use client"

import { notFound } from "next/navigation"
import { useEffect, useState } from "react"
import { useSupabase } from "@/app/supabase/client"
import Statistics from "@/components/Statistics"
import ExpirationChart from "@/components/ExpirationChart"

export default function DashboardPage() {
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
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-4">
        {/* Header */}
        <header className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">
            Dashboard
          </h1>
          <p className="text-gray-600 mt-1">
            Track your food inventory, monitor expiration dates, reduce waste
          </p>
        </header>

        {/* Stats Cards */}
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

        {/* Expiration Chart */}
        <ExpirationChart />

        {/* Quick Stats Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Recently added items - placeholder */}
          <div className="card p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-4">Recently Added</h3>
            <p className="text-gray-400">Items added recently will appear here</p>
          </div>
        </div>
      </div>
    </main>
  )
}
