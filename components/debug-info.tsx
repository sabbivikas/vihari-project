"use client"

import { useState, useEffect } from "react"

export function DebugInfo() {
  const [isVisible, setIsVisible] = useState(false)
  const [debugInfo, setDebugInfo] = useState({
    useLocalStorageOnly: "unknown",
    localStorageStories: "unknown",
  })

  useEffect(() => {
    // Update debug info
    const updateDebugInfo = () => {
      if (typeof window === "undefined") return

      setDebugInfo({
        useLocalStorageOnly: localStorage.getItem("useLocalStorageOnly") || "not set",
        localStorageStories: localStorage.getItem("bus-stop-stories")
          ? `${JSON.parse(localStorage.getItem("bus-stop-stories") || "[]").length} stories`
          : "no stories",
      })
    }

    updateDebugInfo()

    // Update every second while visible
    let interval: NodeJS.Timeout | null = null
    if (isVisible) {
      interval = setInterval(updateDebugInfo, 1000)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isVisible])

  if (!isVisible) {
    return (
      <button
        onClick={() => setIsVisible(true)}
        className="fixed bottom-2 left-2 bg-gray-800/50 text-white/70 text-xs px-2 py-1 rounded-md z-50"
      >
        Debug
      </button>
    )
  }

  return (
    <div className="fixed bottom-2 left-2 bg-gray-800/80 text-white/90 text-xs p-2 rounded-md z-50 max-w-xs">
      <div className="flex justify-between mb-1">
        <h4 className="font-bold">Debug Info</h4>
        <button onClick={() => setIsVisible(false)} className="text-white/70 hover:text-white">
          Close
        </button>
      </div>
      <div>
        <div>Storage Mode: {debugInfo.useLocalStorageOnly}</div>
        <div>Local Stories: {debugInfo.localStorageStories}</div>
      </div>
    </div>
  )
}
