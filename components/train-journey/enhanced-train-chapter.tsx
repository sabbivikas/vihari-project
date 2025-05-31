"use client"

import { useState, useEffect, useRef } from "react"
import { EnhancedNightScenery } from "./enhanced-night-scenery"
import { MultiCarTrain } from "./multi-car-train"
import { ChapterOneRain } from "./chapter-one-rain"
import { Music, Pause, ArrowLeft, Maximize, Minimize } from "lucide-react"
import { ResponsiveContainer } from "@/components/responsive-container"

interface EnhancedTrainChapterProps {
  onBack: () => void
  onMusicToggle?: () => void
  isMusicPlaying?: boolean
  isMusicReady?: boolean
}

export function EnhancedTrainChapter({
  onBack,
  onMusicToggle,
  isMusicPlaying = false,
  isMusicReady = false,
}: EnhancedTrainChapterProps) {
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 })
  const mainContainerRef = useRef<HTMLDivElement>(null)
  const [fadeIn, setFadeIn] = useState(false)

  // Fade-in effect on component mount
  useEffect(() => {
    const timer = setTimeout(() => {
      setFadeIn(true)
    }, 100)

    return () => clearTimeout(timer)
  }, [])

  // Enhanced fullscreen and dimension tracking
  useEffect(() => {
    const updateState = () => {
      const isCurrentlyFullscreen = !!(
        document.fullscreenElement ||
        (document as any).webkitFullscreenElement ||
        (document as any).mozFullScreenElement ||
        (document as any).msFullscreenElement
      )

      setIsFullscreen(isCurrentlyFullscreen)

      // Get accurate dimensions
      const width = isCurrentlyFullscreen ? screen.width : window.innerWidth
      const height = isCurrentlyFullscreen ? screen.height : window.innerHeight

      setDimensions({ width, height })
    }

    updateState()

    // Listen to all relevant events
    const events = [
      "fullscreenchange",
      "webkitfullscreenchange",
      "mozfullscreenchange",
      "MSFullscreenChange",
      "resize",
      "orientationchange",
    ]

    events.forEach((event) => {
      if (event.includes("fullscreen")) {
        document.addEventListener(event, updateState)
      } else {
        window.addEventListener(event, updateState)
      }
    })

    return () => {
      events.forEach((event) => {
        if (event.includes("fullscreen")) {
          document.removeEventListener(event, updateState)
        } else {
          window.removeEventListener(event, updateState)
        }
      })
    }
  }, [])

  // Enhanced fullscreen toggle with proper element targeting
  const toggleFullscreen = async () => {
    try {
      if (!isFullscreen) {
        // Enter fullscreen - target the main container
        const element = mainContainerRef.current || document.documentElement

        if (element.requestFullscreen) {
          await element.requestFullscreen()
        } else if ((element as any).webkitRequestFullscreen) {
          await (element as any).webkitRequestFullscreen()
        } else if ((element as any).mozRequestFullScreen) {
          await (element as any).mozRequestFullScreen()
        } else if ((element as any).msRequestFullscreen) {
          await (element as any).msRequestFullscreen()
        }
      } else {
        // Exit fullscreen
        if (document.exitFullscreen) {
          await document.exitFullscreen()
        } else if ((document as any).webkitExitFullscreen) {
          await (document as any).webkitExitFullscreen()
        } else if ((document as any).mozCancelFullScreen) {
          await (document as any).mozCancelFullScreen()
        } else if ((document as any).msExitFullscreen) {
          await (document as any).msExitFullscreen()
        }
      }
    } catch (error) {
      console.error("Fullscreen toggle failed:", error)
    }
  }

  // Calculate responsive button sizes based on screen size
  const getButtonSize = () => {
    const minDimension = Math.min(dimensions.width || window.innerWidth, dimensions.height || window.innerHeight)
    if (minDimension < 480) return "w-9 h-9" // Small mobile
    if (minDimension < 768) return "w-10 h-10" // Large mobile
    if (minDimension < 1024) return "w-11 h-11" // Tablet
    return "w-12 h-12" // Desktop
  }

  const getIconSize = () => {
    const minDimension = Math.min(dimensions.width || window.innerWidth, dimensions.height || window.innerHeight)
    if (minDimension < 480) return "w-3.5 h-3.5"
    if (minDimension < 768) return "w-4 h-4"
    return "w-4 h-4"
  }

  const getPadding = () => {
    const minDimension = Math.min(dimensions.width || window.innerWidth, dimensions.height || window.innerHeight)
    if (minDimension < 480) return "p-3"
    if (minDimension < 768) return "p-4"
    return "p-6"
  }

  return (
    <ResponsiveContainer>
      <div
        ref={mainContainerRef}
        className={`w-full h-full relative overflow-hidden bg-black transition-opacity duration-1500 ${
          fadeIn ? "opacity-100" : "opacity-0"
        }`}
        style={{
          width: "100%",
          height: "100%",
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
        }}
      >
        {/* Back button - top left */}
        <div className={`absolute top-0 left-0 z-20 ${getPadding()}`}>
          <button
            className={`${getButtonSize()} rounded-full bg-white/8 backdrop-blur-sm flex items-center justify-center text-white/70 hover:bg-white/15 hover:text-white/90 transition-all duration-300 border border-white/10`}
            onClick={onBack}
            title="Back to selection"
          >
            <ArrowLeft className={getIconSize()} />
          </button>
        </div>

        {/* Fullscreen button - top right */}
        <div className={`absolute top-0 right-0 z-20 ${getPadding()}`}>
          <button
            className={`${getButtonSize()} rounded-full bg-white/8 backdrop-blur-sm flex items-center justify-center text-white/70 hover:bg-white/15 hover:text-white/90 transition-all duration-300 border border-white/10`}
            onClick={toggleFullscreen}
            title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          >
            {isFullscreen ? <Minimize className={getIconSize()} /> : <Maximize className={getIconSize()} />}
          </button>
        </div>

        {/* Enhanced night scenery - fills entire container */}
        <EnhancedNightScenery />

        {/* Extended multi-car realistic train */}
        <MultiCarTrain />

        {/* Chapter One rain effects */}
        <ChapterOneRain />

        {/* Music control - bottom right */}
        <div className={`absolute bottom-0 right-0 z-20 ${getPadding()}`}>
          <button
            className={`${getButtonSize()} rounded-full bg-white/8 backdrop-blur-sm flex items-center justify-center text-white/70 hover:bg-white/15 hover:text-white/90 transition-all duration-300 border border-white/10`}
            onClick={onMusicToggle}
            disabled={!isMusicReady}
            title={isMusicPlaying ? "Pause music" : "Play music"}
          >
            {isMusicPlaying ? <Pause className={getIconSize()} /> : <Music className={getIconSize()} />}
          </button>
        </div>
      </div>
    </ResponsiveContainer>
  )
}
