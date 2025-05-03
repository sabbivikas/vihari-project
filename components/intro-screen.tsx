"use client"

import { useState, useEffect } from "react"
import { Fireflies } from "./fireflies"

interface IntroScreenProps {
  onComplete: () => void
}

export function IntroScreen({ onComplete }: IntroScreenProps) {
  const [text, setText] = useState("")
  const [showSubtitle, setShowSubtitle] = useState(false)
  const [fadeOut, setFadeOut] = useState(false)

  const title = "chapter -1"
  const subtitle = "two stops apart"

  useEffect(() => {
    let currentIndex = 0
    let timer: NodeJS.Timeout

    // Typewriter effect for main title
    const typeTitle = () => {
      if (currentIndex < title.length) {
        setText(title.substring(0, currentIndex + 1))
        currentIndex++
        timer = setTimeout(typeTitle, 150)
      } else {
        // Show subtitle after title is complete
        setTimeout(() => {
          setShowSubtitle(true)

          // Start fade out after subtitle is shown
          setTimeout(() => {
            setFadeOut(true)

            // Complete the intro after fade out
            setTimeout(onComplete, 1500)
          }, 3000)
        }, 500)
      }
    }

    // Start typing after a short delay
    timer = setTimeout(typeTitle, 1000)

    return () => clearTimeout(timer)
  }, [title, onComplete])

  return (
    <div
      className={`fixed inset-0 bg-black flex flex-col items-center justify-center transition-opacity duration-1500 ${
        fadeOut ? "opacity-0" : "opacity-100"
      }`}
    >
      <Fireflies />

      <div className="relative z-10 text-center px-4">
        <h1 className="font-cormorant text-xs sm:text-sm md:text-base font-light text-white/70 mb-2 sm:mb-3 tracking-widest">
          {text}
          <span
            className={`inline-block w-[0.5em] h-[1.2em] bg-white/50 ml-1 animate-blink ${
              text.length === title.length ? "opacity-0" : "opacity-100"
            }`}
          ></span>
        </h1>

        {showSubtitle && (
          <h2 className="font-cormorant text-lg sm:text-xl md:text-3xl text-white opacity-0 animate-fade-in tracking-wide font-light italic">
            {subtitle}
          </h2>
        )}
      </div>
    </div>
  )
}
