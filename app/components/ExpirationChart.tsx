"use client"

import { useEffect, useState } from "react"
import { useSupabase } from "../../supabase/client"
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, BarElement, Title, Tooltip, Legend } from "chart.js"
import "chart.js/auto"