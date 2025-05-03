"use client"

import { useEffect } from "react"
import { setupDatabase } from "@/app/actions"
import { migrateStoriesIfNeeded } from "@/lib/local-storage"

export function DbInitializer() {
  useEffect(() => {
    // Migrate stories from old key to new key
    migrateStoriesIfNeeded()

    const initDb = async () => {
      try {
        const result = await setupDatabase()

        // Set the localStorage flag based on the result
        if (typeof window !== "undefined") {
          localStorage.setItem("useLocalStorageOnly", result.useLocalStorage ? "true" : "false")
        }
      } catch (error) {
        console.error("Error initializing database:", error)
        // Set to use localStorage on error
        if (typeof window !== "undefined") {
          localStorage.setItem("useLocalStorageOnly", "true")
        }
      }
    }

    initDb()
  }, [])

  // This component doesn't render anything visible
  return null
}
