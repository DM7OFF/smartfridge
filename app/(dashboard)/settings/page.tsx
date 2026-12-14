import { notFound, useParams } from "next/navigation"
import { useEffect, useState } from "react"
import { useSupabase } from "@/app/supabase/client"
import { Button } from "@/components/Button"

export default function SettingsPage() {
  const { supabaseServerClient } = useSupabase()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notificationPreferences, setNotificationPreferences] = useState({
    expiringSoon: true,
    expired: true,
    lowStock: false,
    weeklySummary: true,
  })

  useEffect(() => {
    async function getUser() {
      const { data } = await supabaseServerClient.auth.getUser()
      setUser(data?.user ?? null)
      setLoading(false)
    }

    getUser()

    // Listen for auth changes
    const { data: { subscription } } = supabaseServerClient.auth.onAuthStateChange(
      (event, session) => {
        setUser(session?.user ?? null)
        if (event === "SIGNED_OUT") {
          setNotificationPreferences({
            expiringSoon: true,
            expired: true,
            lowStock: false,
            weeklySummary: true,
          })
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [supabaseServerClient])

  if (!user) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p>Please sign in to access settings</p>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Settings
          </h1>
          <p className="text-gray-600 mt-1">
            Customize your notification preferences and account settings
          </p>
        </header>

        {/* Notification Preferences */}
        <div className="card mb-6 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Notification Preferences
          </h2>

          <form
            onSubmit={e => {
              e.preventDefault()
              // In a real app, we'd save these preferences
              console.log("Saving notification preferences:", notificationPreferences)
              setError(null)
            }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notificationPreferences.expiringSoon}
                    onChange={(e) =>
                      setNotificationPreferences({
                        ...notificationPreferences,
                        expiringSoon: e.target.checked,
                      })
                    }
                    className="w-4 h-4 rounded border-gray-500"
                  />
                  Expiring Soon Alerts
                </label>
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notificationPreferences.expired}
                    onChange={(e) =>
                      setNotificationPreferences({
                        ...notificationPreferences,
                        expired: e.target.checked,
                      })
                    }
                    className="w-4 h-4 rounded border-gray-500"
                  />
                  Expired Product Alerts
                </label>
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notificationPreferences.lowStock}
                    onChange={(e) =>
                      setNotificationPreferences({
                        ...notificationPreferences,
                        lowStock: e.target.checked,
                      })
                    }
                    className="w-4 h-4 rounded border-gray-500"
                  />
                  Low Stock Alerts
                </label>
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notificationPreferences.weeklySummary}
                    onChange={(e) =>
                      setNotificationPreferences({
                        ...notificationPreferences,
                        weeklySummary: e.target.checked,
                      })
                    }
                    className="w-4 h-4 rounded border-gray-500"
                  />
                  Weekly Summary Email
                </label>
              </div>
            </div>

            <div className="mt-6">
              <Button type="submit" variant="primary">
                Save Preferences
              </Button>
            </div>
          </form>
        </div>

        {/* Account Section */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Account
          </h2>

          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-500">Member since</p>
              <p className="font-medium text-gray-900">{new Date().toLocaleDateString()}</p>
            </div>

            <Button
              variant="secondary"
              onClick={() =>
                supabaseServerClient.auth.signOut().then(() => window.location.href = "/")
              }
            >
              Log Out
            </Button>
          </div>
        </div>
      </div>
    </main>
  )
}
