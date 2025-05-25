"use client"

import { useState, useEffect, useRef } from "react"
import { RainEffect } from "@/components/rain-effect"
import { StaticCityscape } from "@/components/static-cityscape"
import { MovingClouds } from "@/components/moving-clouds"
import { PassingCars } from "@/components/passing-cars"
import { Music, Pause, Maximize, Minimize } from "lucide-react"
import { ResponsiveContainer } from "@/components/responsive-container"
import { IntroScreen } from "@/components/intro-screen"
import { WelcomeMessage } from "@/components/welcome-message"
import { DialogueBubbles } from "@/components/dialogue-bubbles"
// Import the DbInitializer at the top of the file
import { DbInitializer } from "@/components/db-initializer"

type TimeOfDay = "night"

// Declare YT as a global type to avoid Typescript errors
declare global {
  interface Window {
    YT: any
    onYouTubeIframeAPIReady: () => void
  }
}

export default function Home() {
  const [timeOfDay] = useState<TimeOfDay>("night")
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPlayerReady, setIsPlayerReady] = useState(false)
  const playerRef = useRef<any>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [transitionProgress] = useState(0)
  const [showIntro, setShowIntro] = useState(true)
  const [showWelcome, setShowWelcome] = useState(false)
  const [appOpacity, setAppOpacity] = useState(0)

  // Handle intro completion
  const handleIntroComplete = () => {
    setShowIntro(false)
    setShowWelcome(true)
  }

  // Handle welcome message completion
  const handleWelcomeComplete = () => {
    setShowWelcome(false)
    // Fade in the main app
    setTimeout(() => {
      setAppOpacity(1)
    }, 100)
  }

  // Initialize YouTube player
  useEffect(() => {
    if (showIntro || showWelcome) return // Don't initialize player during intro or welcome

    // Load YouTube API
    if (!document.getElementById("youtube-api")) {
      const tag = document.createElement("script")
      tag.id = "youtube-api"
      tag.src = "https://www.youtube.com/iframe_api"
      const firstScriptTag = document.getElementsByTagName("script")[0]
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag)
    }

    // Create YouTube player when API is ready
    window.onYouTubeIframeAPIReady = () => {
      if (!document.getElementById("youtube-player")) {
        const playerDiv = document.createElement("div")
        playerDiv.id = "youtube-player"
        document.body.appendChild(playerDiv)
      }

      playerRef.current = new window.YT.Player("youtube-player", {
        height: "0",
        width: "0",
        videoId: "Dx5qFachd3A", // The YouTube video ID from the URL
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          modestbranding: 1,
          rel: 0,
        },
        events: {
          onReady: (event) => {
            setIsPlayerReady(true)
            setIsPlaying(true)
            // Start with volume at 50%
            event.target.setVolume(50)
          },
          onStateChange: (event) => {
            // Update playing state based on player state
            setIsPlaying(event.data === window.YT.PlayerState.PLAYING)
          },
        },
      })
    }

    // If YouTube API is already loaded, initialize player directly
    if (window.YT && window.YT.Player) {
      window.onYouTubeIframeAPIReady()
    }

    // Cleanup
    return () => {
      if (playerRef.current) {
        playerRef.current.destroy()
      }
    }
  }, [showIntro, showWelcome])

  // Toggle play/pause
  const togglePlay = () => {
    if (!playerRef.current || !isPlayerReady) return

    if (isPlaying) {
      playerRef.current.pauseVideo()
    } else {
      playerRef.current.playVideo()
    }
    setIsPlaying(!isPlaying)
  }

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`)
      })
      setIsFullscreen(true)
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen()
        setIsFullscreen(false)
      }
    }
  }

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange)

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange)
    }
  }, [])

  return (
    <>
      {showIntro && <IntroScreen onComplete={handleIntroComplete} />}
      {showWelcome && <WelcomeMessage onComplete={handleWelcomeComplete} />}

      <div className="transition-opacity duration-1500" style={{ opacity: appOpacity }}>
        <ResponsiveContainer>
          <DbInitializer />
          <main className="w-full h-full flex flex-col relative overflow-hidden">
            {/* Fullscreen button */}
            <button
              className="absolute top-4 right-4 z-20 w-10 h-10 md:w-12 md:h-12 rounded-full bg-black/20 backdrop-blur-sm flex items-center justify-center text-white/80 hover:bg-black/30 transition-colors"
              onClick={toggleFullscreen}
              title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            >
              {isFullscreen ? (
                <Minimize className="w-4 h-4 md:w-5 md:h-5" />
              ) : (
                <Maximize className="w-4 h-4 md:w-5 md:h-5" />
              )}
            </button>

            {/* Static cityscape background */}
            <StaticCityscape timeOfDay={timeOfDay} weather="rain" transitionProgress={transitionProgress} />

            {/* Moving clouds */}
            <MovingClouds timeOfDay={timeOfDay} speed={1.5} transitionProgress={transitionProgress} />

            {/* Passing cars */}
            <PassingCars timeOfDay={timeOfDay} />

            {/* Rain effect */}
            <RainEffect />

            {/* Interactive dialogue bubbles */}
            <DialogueBubbles timeOfDay={timeOfDay} />

            {/* Bottom controls - only music button */}
            <div className="absolute bottom-0 right-0 z-10 p-4 md:p-6 flex justify-end items-end">
              {/* Music button */}
              <button
                className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-black/20 backdrop-blur-sm flex items-center justify-center text-white/80 hover:bg-black/30 transition-colors"
                onClick={togglePlay}
              >
                {isPlaying ? <Pause className="w-4 h-4 md:w-5 md:h-5" /> : <Music className="w-4 h-4 md:w-5 md:h-5" />}
              </button>
            </div>
          </main>
        </ResponsiveContainer>
      </div>
    </>
  )
}
