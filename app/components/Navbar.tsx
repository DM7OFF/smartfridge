"use client"

import { useSupabase } from "@/app/supabase/client"
import { useNavigate } from "react-router-dom"
import { LogOut } from "lucide-react"

interface NavItem {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

export function Navbar() {
  const { supabaseServerClient } = useSupabase()
  const navigate = useNavigate()

  const [user, setUser] = useState(null)

  useEffect(() => {
    async function getUser() {
      const { data } = await supabaseServerClient.auth.getUser()
      setUser(data?.user ?? null)
    }
    getUser()
  }, [supabaseServerClient])

  const navItems: NavItem[] = [
    { label: "Dashboard", href: "/dashboard", icon: () => <svg /> },
    { label: "My Fridge", href: "/dashboard/fridge", icon: () => <svg /> },
    { label: "Freezer", href: "/dashboard/freezer", icon: () => <svg /> },
    { label: "Pantry", href: "/dashboard/pantry", icon: () => <svg /> },
    { label: "Recipes", href: "/dashboard/recipes", icon: () => <svg /> },
    { label: "Shopping List", href: "/dashboard/shopping-list", icon: () => <svg /> },
    { label: "Settings", href: "/settings", icon: () => <svg /> },
  ]

  return (
    <nav className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-soft-green flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
              <line x1="8" y1="21" x2="16" y2="21"></line>
              <line x1="12" y1="17" x2="12" y2="21"></line>
            </svg>
          </div>
          <span className="text-xl font-bold text-gray-900">SmartFridge</span>
        </div>

        <div className="hidden md:flex items-center gap-6">
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className={`text-gray-600 hover:text-soft-green transition-colors ${navigate().startsWith(item.href) ? "text-soft-green font-medium" : ""}`}
            >
              {item.icon()}
              <span className="ml-2">{item.label}</span>
            </a>
          ))}
        </div>

        {/* Mobile menu button and user menu */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            onClick={() => navigate("/dashboard")}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
          {user ? (
            <div className="relative">
              <button
                onClick={() => navigate("/settings")}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors flex items-center gap-2"
              >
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
                  <circle cx="12" cy="12" r="3"></circle>
                  <path d="M18.8 5.1a1.8 1.8 0 0 0-1.4-.3L12 10"></path>
                  <path d="M6.6 3.4a1.8 1.8 0 0 0-.3 1.4l(......"></path>
                </svg>
                Settings
              </button>
              <ul
                role="menu"
                className="absolute right-0 mt-2 w-48 rounded-md bg-white shadow-lg border border-gray-200 divide-y divide-gray-100 p-1"
              >
                <li>
                  <role="menuitem">
                    <a
                      href="/settings"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      role="menuitem"
                    >
                      Settings
                    </a>
                  </role="menuitem">
                </li>
                <li>
                  <role="menuitem">
                    <a
                      href="/"
                      onClick={() => supabaseServerClient.auth.signOut()}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      role="menuitem"
                    >
                      Log Out
                    </a>
                  </role="menuitem">
                </li>
              </ul>
            </div>
          ) : (
            <button
              onClick={() => navigate("/")}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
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
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
              Sign In
            </button>
          )}
        </div>
      </div>
    </nav>
  )
}
