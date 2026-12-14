"use client"

import { notFound } from "next/navigation"
import { useEffect, useState } from "react"
import { useSupabase } from "../../supabase/client"
import { Button } from "@/components/Button"

export function Navbar() {
  const { supabaseServerClient } = useSupabase()
  // ...