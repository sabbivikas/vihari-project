"use client"

import { useState, useEffect } from "react"
import { migrateStoriesIfNeeded } from "@/lib/local-storage"
import { getStories } from "@/lib/story-service"

export function DebugInfo() {
  const [storageInfo, setStorageInfo] = useState<{ [key: string]: number }>({})
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const updateStorageInfo = () => {
      const info: { [key: string]: number } = {}

      // Check for stories in different localStorage keys
      const keys = ["bus-stop-stories", "chapter-1-stories"]

      keys.forEach((key) => {
        try {
          const data = localStorage.getItem(key)
          if (data) {
            const parsed = JSON.parse(data)
            info[key] = Array.isArray(parsed) ? parsed.length : 0
          } else {
            info[key] = 0
          }
        } catch (e) {
          info[key] = -1 // Error parsing
        }
      })

      setStorageInfo(info)
    }

    updateStorageInfo()

    // Update when storage changes
    window.addEventListener("storage", updateStorageInfo)
    return () => window.removeEventListener("storage", updateStorageInfo)
  }, [])

  if (!isVisible) {
    return (
      <button
        onClick={() => setIsVisible(true)}
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-amber-800/80 text-white text-xs px-2 py-1 rounded-full"
      >
        Debug
      </button>
    )
  }

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-amber-800/80 text-white text-xs p-2 rounded-md">
      <div className="flex justify-between mb-1">
        <span>Storage Info:</span>
        <button onClick={() => setIsVisible(false)} className="ml-4">
          ×
        </button>
      </div>
      {Object.entries(storageInfo).map(([key, count]) => (
        <div key={key}>
          {key}: {count} stories
        </div>
      ))}
      <div className="mt-1 flex gap-2">
        <button
          onClick={() => {
            if (typeof window !== "undefined") {
              migrateStoriesIfNeeded()
              // Trigger update
              window.dispatchEvent(new Event("storage"))
            }
          }}
          className="bg-amber-700 px-1 rounded"
        >
          Migrate
        </button>
        <button
          onClick={() => {
            if (typeof window !== "undefined") {
              getStories().then((stories: any) => {
                console.log("Stories:", stories)
                alert(`Found ${stories.length} stories`)
              })
            }
          }}
          className="bg-amber-700 px-1 rounded"
        >
          Load
        </button>
      </div>
    </div>
  )
}
