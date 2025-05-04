"use client"

import { useEffect } from "react"
import { setupDatabase } from "@/app/actions"

// We don't need to track state since we're using a global flag in story-service.ts
export function DbInitializer() {
  useEffect(() => {
    const initDb = async () => {
      try {
        await setupDatabase()
        // The setupDatabase function will set the useLocalStorageOnly flag if needed
      } catch (error) {
        // Silently fail - we'll fall back to localStorage
      }
    }

    initDb()
  }, [])

  // This component doesn't render anything visible
  return null
}
