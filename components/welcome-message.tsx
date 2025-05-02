"use client"

import { useState, useEffect } from "react"

interface WelcomeMessageProps {
  isDarkMode: boolean
}

export function WelcomeMessage({ isDarkMode }: WelcomeMessageProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Delay the appearance of the welcome message for a smoother experience
    const timer = setTimeout(() => {
      setIsVisible(true)
    }, 500)

    return () => clearTimeout(timer)
  }, [])

  return (
    <div
      className={`
        max-w-md p-6 rounded-lg backdrop-blur-sm transition-all duration-1000
        ${isVisible ? "opacity-100" : "opacity-0"}
        ${
          isDarkMode
            ? "bg-black/70 text-white border border-gray-800"
            : "bg-white/70 text-gray-800 border border-gray-200"
        }
      `}
    >
      <h1 className="text-2xl font-bold mb-2">Welcome to Codespace</h1>
      <p className="text-sm opacity-80">
        This is a chill space for you to focus while you code. Enjoy the ambient atmosphere, play some lo-fi beats, and
        get into your flow state.
      </p>
    </div>
  )
}
