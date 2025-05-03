"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { useMediaQuery } from "@/hooks/use-media-query"

interface DialogueBubblesProps {
  timeOfDay: "day" | "night"
}

export function DialogueBubbles({ timeOfDay }: DialogueBubblesProps) {
  const [leftDialogueVisible, setLeftDialogueVisible] = useState(false)
  const [rightDialogueVisible, setRightDialogueVisible] = useState(false)
  const [leftDialogueText, setLeftDialogueText] = useState("")
  const [rightDialogueText, setRightDialogueText] = useState("")
  const canvasRef = useRef<HTMLDivElement>(null)
  const leftTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const rightTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const leftTypingRef = useRef<NodeJS.Timeout | null>(null)
  const rightTypingRef = useRef<NodeJS.Timeout | null>(null)

  // Check if on mobile
  const isMobile = useMediaQuery("(max-width: 640px)")

  const leftFullText = "I left without saying goodbye, chasing a life I've only seen in dreams."
  const rightFullText = "I'm walking a path lit by wonder, chasing stories the world hasn't told me yet."

  // Store window dimensions to calculate character positions
  const [dimensions, setDimensions] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 0,
    height: typeof window !== "undefined" ? window.innerHeight : 0,
  })

  // Update dimensions on resize
  useEffect(() => {
    const handleResize = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      })
    }

    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  // Calculate character positions based on the StaticCityscape component
  const roadY = dimensions.height * 0.7
  const leftCharacterX = dimensions.width * 0.3
  const rightCharacterX = dimensions.width * 0.7
  const characterY = roadY - 70 // Approximate position of the sitting figures

  // Typing animation function
  const animateTyping = (
    fullText: string,
    setText: React.Dispatch<React.SetStateAction<string>>,
    ref: React.MutableRefObject<NodeJS.Timeout | null>,
  ) => {
    let index = 0

    const type = () => {
      if (index <= fullText.length) {
        setText(fullText.slice(0, index))
        index++
        ref.current = setTimeout(type, 50) // Adjust speed as needed
      }
    }

    type()
  }

  // Handle mouse movement
  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return

    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    // Define hit areas for the characters - larger on mobile for easier touch
    const hitRadius = isMobile ? 60 : 40

    // Check if hovering over left character
    const isOverLeftCharacter = Math.abs(x - leftCharacterX) < hitRadius && Math.abs(y - characterY) < hitRadius

    // Check if hovering over right character
    const isOverRightCharacter = Math.abs(x - rightCharacterX) < hitRadius && Math.abs(y - characterY) < hitRadius

    // Handle left character hover
    if (isOverLeftCharacter && !leftDialogueVisible) {
      setLeftDialogueVisible(true)
      setRightDialogueVisible(false)
      setLeftDialogueText("")

      // Clear any existing timeouts
      if (leftTimeoutRef.current) clearTimeout(leftTimeoutRef.current)
      if (rightTimeoutRef.current) clearTimeout(rightTimeoutRef.current)
      if (leftTypingRef.current) clearTimeout(leftTypingRef.current)
      if (rightTypingRef.current) clearTimeout(rightTypingRef.current)

      // Start typing animation
      animateTyping(leftFullText, setLeftDialogueText, leftTypingRef)

      // Auto-hide after 5 seconds
      leftTimeoutRef.current = setTimeout(() => {
        setLeftDialogueVisible(false)
      }, 5000)
    }

    // Handle right character hover
    else if (isOverRightCharacter && !rightDialogueVisible) {
      setRightDialogueVisible(true)
      setLeftDialogueVisible(false)
      setRightDialogueText("")

      // Clear any existing timeouts
      if (leftTimeoutRef.current) clearTimeout(leftTimeoutRef.current)
      if (rightTimeoutRef.current) clearTimeout(rightTimeoutRef.current)
      if (leftTypingRef.current) clearTimeout(leftTypingRef.current)
      if (rightTypingRef.current) clearTimeout(rightTypingRef.current)

      // Start typing animation
      animateTyping(rightFullText, setRightDialogueText, rightTypingRef)

      // Auto-hide after 5 seconds
      rightTimeoutRef.current = setTimeout(() => {
        setRightDialogueVisible(false)
      }, 5000)
    }
  }

  // Handle touch events for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!canvasRef.current) return

    const rect = canvasRef.current.getBoundingClientRect()
    const touch = e.touches[0]

    const x = touch.clientX - rect.left
    const y = touch.clientY - rect.top

    // Larger hit area for touch
    const hitRadius = 60

    // Check if touching left character
    const isOverLeftCharacter = Math.abs(x - leftCharacterX) < hitRadius && Math.abs(y - characterY) < hitRadius

    // Check if touching right character
    const isOverRightCharacter = Math.abs(x - rightCharacterX) < hitRadius && Math.abs(y - characterY) < hitRadius

    if (isOverLeftCharacter && !leftDialogueVisible) {
      setLeftDialogueVisible(true)
      setRightDialogueVisible(false)
      setLeftDialogueText("")

      // Clear existing timeouts
      if (leftTimeoutRef.current) clearTimeout(leftTimeoutRef.current)
      if (rightTimeoutRef.current) clearTimeout(rightTimeoutRef.current)
      if (leftTypingRef.current) clearTimeout(leftTypingRef.current)
      if (rightTypingRef.current) clearTimeout(rightTypingRef.current)

      // Start typing animation
      animateTyping(leftFullText, setLeftDialogueText, leftTypingRef)

      // Auto-hide after 5 seconds
      leftTimeoutRef.current = setTimeout(() => {
        setLeftDialogueVisible(false)
      }, 5000)
    } else if (isOverRightCharacter && !rightDialogueVisible) {
      setRightDialogueVisible(true)
      setLeftDialogueVisible(false)
      setRightDialogueText("")

      // Clear existing timeouts
      if (leftTimeoutRef.current) clearTimeout(leftTimeoutRef.current)
      if (rightTimeoutRef.current) clearTimeout(rightTimeoutRef.current)
      if (leftTypingRef.current) clearTimeout(leftTypingRef.current)
      if (rightTypingRef.current) clearTimeout(rightTypingRef.current)

      // Start typing animation
      animateTyping(rightFullText, setRightDialogueText, rightTypingRef)

      // Auto-hide after 5 seconds
      rightTimeoutRef.current = setTimeout(() => {
        setRightDialogueVisible(false)
      }, 5000)
    }
  }

  // Clean up timeouts on unmount
  useEffect(() => {
    return () => {
      if (leftTimeoutRef.current) clearTimeout(leftTimeoutRef.current)
      if (rightTimeoutRef.current) clearTimeout(rightTimeoutRef.current)
      if (leftTypingRef.current) clearTimeout(leftTypingRef.current)
      if (rightTypingRef.current) clearTimeout(rightTypingRef.current)
    }
  }, [])

  return (
    <div
      ref={canvasRef}
      className="absolute inset-0 z-10"
      onMouseMove={handleMouseMove}
      onTouchStart={handleTouchStart}
    >
      {/* Left character dialogue */}
      {leftDialogueVisible && (
        <div
          className="absolute transform -translate-x-1/2 -translate-y-full transition-opacity duration-500"
          style={{
            left: leftCharacterX,
            top: characterY - 20,
            opacity: leftDialogueVisible ? 1 : 0,
            maxWidth: isMobile ? "180px" : "240px",
          }}
        >
          <div className="bg-white/90 backdrop-blur-sm text-gray-800 p-3 sm:p-4 rounded-lg border border-gray-200 shadow-lg">
            <p className="font-cormorant text-base sm:text-lg italic tracking-wide">"{leftDialogueText}"</p>
          </div>
          <div className="w-4 h-4 bg-white/90 rotate-45 transform translate-x-1/2 -translate-y-1/2 absolute left-1/2 -bottom-1 border-r border-b border-gray-200"></div>
        </div>
      )}

      {/* Right character dialogue */}
      {rightDialogueVisible && (
        <div
          className="absolute transform -translate-x-1/2 -translate-y-full transition-opacity duration-500"
          style={{
            left: rightCharacterX,
            top: characterY - 20,
            opacity: rightDialogueVisible ? 1 : 0,
            maxWidth: isMobile ? "180px" : "240px",
          }}
        >
          <div className="bg-white/90 backdrop-blur-sm text-gray-800 p-3 sm:p-4 rounded-lg border border-gray-200 shadow-lg">
            <p className="font-cormorant text-base sm:text-lg italic tracking-wide">"{rightDialogueText}"</p>
          </div>
          <div className="w-4 h-4 bg-white/90 rotate-45 transform translate-x-1/2 -translate-y-1/2 absolute left-1/2 -bottom-1 border-r border-b border-gray-200"></div>
        </div>
      )}
    </div>
  )
}
