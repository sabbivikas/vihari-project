"use client"

import { useState, useEffect, useRef } from "react"
import { Fireflies } from "./fireflies"

interface WelcomeMessageProps {
  onComplete: () => void
}

export function WelcomeMessage({ onComplete }: WelcomeMessageProps) {
  const [text, setText] = useState("")
  const [showFadeIn, setShowFadeIn] = useState(false)
  const [fadeOut, setFadeOut] = useState(false)
  const typingRef = useRef<NodeJS.Timeout | null>(null)
  const fadeTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const fullText = `some days, it feels like the world is moving too fast.
everyone's rushing, posting, proving, performing.
but deep down, you're just trying to figure out where you're going — and who you're becoming.

this platform is a pause.
a quiet stop on your journey.
a place to write, reflect, and wander — without noise.

choose your chapter. each tells a different story of connection, 
solitude, and the spaces between destinations.

begin your story. or leave a piece of it behind.

- vikas sabbi`

  useEffect(() => {
    let currentIndex = 0

    // Typewriter effect at normal speed (1x)
    const typeText = () => {
      if (currentIndex < fullText.length) {
        setText(fullText.substring(0, currentIndex + 1))
        currentIndex++
        // 70ms is standard speed for typewriter effect
        typingRef.current = setTimeout(typeText, 70)
      } else {
        // Text is complete, show fade-in effect
        setShowFadeIn(true)

        // Wait 5 seconds after text is complete, then fade out
        fadeTimeoutRef.current = setTimeout(() => {
          setFadeOut(true)

          // Complete after fade out
          setTimeout(onComplete, 1500)
        }, 5000)
      }
    }

    // Start typing after a short delay
    typingRef.current = setTimeout(typeText, 500)

    return () => {
      if (typingRef.current) clearTimeout(typingRef.current)
      if (fadeTimeoutRef.current) clearTimeout(fadeTimeoutRef.current)
    }
  }, [fullText, onComplete])

  return (
    <div
      className={`fixed inset-0 bg-black flex flex-col items-center justify-center transition-opacity duration-1500 ${
        fadeOut ? "opacity-0" : "opacity-100"
      }`}
    >
      <Fireflies />

      <div className="relative z-10 max-w-2xl mx-auto px-6 text-center">
        <div className="font-cormorant text-white/90 text-lg md:text-xl space-y-6 whitespace-pre-line">
          {text}
          <span
            className={`inline-block w-[0.5em] h-[1.2em] bg-white/50 ml-1 animate-blink ${
              text.length === fullText.length ? "opacity-0" : "opacity-100"
            }`}
          ></span>
        </div>
      </div>
    </div>
  )
}
