"use client"

import type React from "react"
import { useEffect, useState, useRef } from "react"

export function ResponsiveContainer({ children }: { children: React.ReactNode }) {
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 })
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Enhanced viewport and fullscreen handling
    const updateDimensions = () => {
      // Get the actual available viewport
      const vw = window.innerWidth
      const vh = window.innerHeight

      // Check if we're in fullscreen mode
      const isFullscreen = !!(
        document.fullscreenElement ||
        (document as any).webkitFullscreenElement ||
        (document as any).mozFullScreenElement ||
        (document as any).msFullscreenElement
      )

      // Use screen dimensions if in fullscreen, otherwise use window dimensions
      const width = isFullscreen ? screen.width : vw
      const height = isFullscreen ? screen.height : vh

      // Set CSS custom properties for consistent calculations
      document.documentElement.style.setProperty("--app-width", `${width}px`)
      document.documentElement.style.setProperty("--app-height", `${height}px`)
      document.documentElement.style.setProperty("--vh", `${height * 0.01}px`)
      document.documentElement.style.setProperty("--vw", `${width * 0.01}px`)

      setDimensions({ width, height })

      // Force container to use exact dimensions
      if (containerRef.current) {
        containerRef.current.style.width = `${width}px`
        containerRef.current.style.height = `${height}px`
      }
    }

    // Initial update
    updateDimensions()

    // Enhanced event listeners
    const events = [
      "resize",
      "orientationchange",
      "fullscreenchange",
      "webkitfullscreenchange",
      "mozfullscreenchange",
      "MSFullscreenChange",
      "visibilitychange",
    ]

    events.forEach((event) => {
      if (event.includes("fullscreen") || event === "visibilitychange") {
        document.addEventListener(event, updateDimensions)
      } else {
        window.addEventListener(event, updateDimensions)
      }
    })

    // Additional orientation change handling for mobile
    window.addEventListener("orientationchange", () => {
      setTimeout(updateDimensions, 100)
      setTimeout(updateDimensions, 500) // Double check after animation
    })

    // Cleanup
    return () => {
      events.forEach((event) => {
        if (event.includes("fullscreen") || event === "visibilitychange") {
          document.removeEventListener(event, updateDimensions)
        } else {
          window.removeEventListener(event, updateDimensions)
        }
      })
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden touch-none select-none"
      style={{
        width: dimensions.width || "100vw",
        height: dimensions.height || "100vh",
        minWidth: dimensions.width || "100vw",
        minHeight: dimensions.height || "100vh",
        maxWidth: dimensions.width || "100vw",
        maxHeight: dimensions.height || "100vh",
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
      }}
    >
      {children}
    </div>
  )
}
