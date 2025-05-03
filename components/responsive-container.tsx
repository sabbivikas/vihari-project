"use client"

import type React from "react"

import { useEffect, useState } from "react"

export function ResponsiveContainer({ children }: { children: React.ReactNode }) {
  const [viewportHeight, setViewportHeight] = useState("100vh")

  useEffect(() => {
    // Fix for mobile viewport height issues
    const updateViewportHeight = () => {
      // Use window.innerHeight for more consistent behavior across devices
      setViewportHeight(`${window.innerHeight}px`)
    }

    // Initial update
    updateViewportHeight()

    // Update on resize
    window.addEventListener("resize", updateViewportHeight)

    // Update on orientation change for mobile devices
    window.addEventListener("orientationchange", () => {
      // Small delay to ensure the browser has updated the viewport dimensions
      setTimeout(updateViewportHeight, 100)
    })

    // Update when device keyboard appears/disappears on mobile
    window.addEventListener("focusin", (e) => {
      // Check if the focused element is an input or textarea
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        // Don't adjust height when keyboard appears
        return
      }
      updateViewportHeight()
    })

    window.addEventListener("focusout", updateViewportHeight)

    // Some mobile browsers need a scroll event to update properly
    window.addEventListener("scroll", updateViewportHeight, { passive: true })

    return () => {
      window.removeEventListener("resize", updateViewportHeight)
      window.removeEventListener("orientationchange", updateViewportHeight)
      window.removeEventListener("focusin", updateViewportHeight)
      window.removeEventListener("focusout", updateViewportHeight)
      window.removeEventListener("scroll", updateViewportHeight)
    }
  }, [])

  return (
    <div style={{ height: viewportHeight }} className="w-full overflow-hidden relative">
      {children}
    </div>
  )
}
