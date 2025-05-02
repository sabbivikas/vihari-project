"use client"

import type React from "react"

import { useEffect, useState } from "react"

export function ResponsiveContainer({ children }: { children: React.ReactNode }) {
  const [viewportHeight, setViewportHeight] = useState("100vh")

  useEffect(() => {
    // Fix for mobile viewport height issues
    const updateViewportHeight = () => {
      setViewportHeight(`${window.innerHeight}px`)
    }

    // Initial update
    updateViewportHeight()

    // Update on resize
    window.addEventListener("resize", updateViewportHeight)

    // Update on orientation change for mobile devices
    window.addEventListener("orientationchange", updateViewportHeight)

    return () => {
      window.removeEventListener("resize", updateViewportHeight)
      window.removeEventListener("orientationchange", updateViewportHeight)
    }
  }, [])

  return (
    <div style={{ height: viewportHeight }} className="w-full overflow-hidden relative">
      {children}
    </div>
  )
}
