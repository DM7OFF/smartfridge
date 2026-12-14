import "./globals.css"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "SmartFridge - Smart Food Inventory",
  description: "Track your food inventory, monitor expiration dates, reduce waste, and generate AI recipes",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
