"use client"

import { cn } from "./utils"

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary"
  size?: "sm" | "md" | "lg"
  startIcon?: React.ReactNode
  endIcon?: React.ReactNode
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  startIcon,
  endIcon,
  ...props
}: ButtonProps) {
  const baseClasses = cn(
    "inline-flex items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none",
    {
      "primary": "bg-soft-green text-white hover:bg-soft-green-dark",
      "secondary": "bg-gray-100 text-gray-800 hover:bg-gray-200",
    }[variant]
  )

  const sizeClasses = cn(
    {
      "sm": "h-8 px-3 text-sm",
      "md": "h-10 px-4 text-base",
      "lg": "h-12 px-6 text-lg",
    }[size]
  )

  return (
    <button
      className={cn(baseClasses, sizeClasses, className)}
      {...props}
    >
      {startIcon && <span className="mr-2">{startIcon}</span>}
      {props.children}
      {endIcon && <span className="ml-2">{endIcon}</span>}
    </button>
  )
}
