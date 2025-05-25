"use client"

import { useEffect, useState } from "react"
import { createClient } from "@supabase/supabase-js"

export function DbInitializer() {
  const [isInitialized, setIsInitialized] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const initializeDb = async () => {
      try {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
        const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

        if (!supabaseUrl || !supabaseAnonKey) {
          throw new Error("Supabase URL and anon key must be provided")
        }

        const supabase = createClient(supabaseUrl, supabaseAnonKey)

        // Test the connection by fetching a count of stories
        const { count, error: connectionError } = await supabase
          .from("stories")
          .select("*", { count: "exact", head: true })

        if (connectionError) {
          throw new Error(`Database connection failed: ${connectionError.message}`)
        }

        console.log(`Database connected successfully. Found ${count} stories.`)
        setIsInitialized(true)
      } catch (err) {
        console.error("Database initialization error:", err)
        setError(err instanceof Error ? err.message : "Unknown database error")
      }
    }

    initializeDb()
  }, [])

  // This component doesn't render anything visible
  return null
}
