"use client"

import { useState, useEffect, useRef } from "react"
import { RainEffect } from "@/components/rain-effect"
import { StaticCityscape } from "@/components/static-cityscape"
import { MovingClouds } from "@/components/moving-clouds"
import { PassingCars } from "@/components/passing-cars"
import { Pause, Maximize, Minimize, X, Headphones } from "lucide-react"
import { ResponsiveContainer } from "@/components/responsive-container"
import { IntroScreen } from "@/components/intro-screen"
import { DialogueBubbles } from "@/components/dialogue-bubbles"
import { StoryButton } from "@/components/story-button"
import { StoriesSection } from "@/components/stories-section"
import { useMediaQuery } from "@/hooks/use-media-query"
import { migrateStoriesIfNeeded } from "@/lib/local-storage"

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
  const [appOpacity, setAppOpacity] = useState(0)
  const [showStories, setShowStories] = useState(false)

  // Responsive breakpoints
  const isMobile = useMediaQuery("(max-width: 640px)")
  const isTablet = useMediaQuery("(min-width: 641px) and (max-width: 1024px)")

  // Handle intro completion
  const handleIntroComplete = () => {
    setShowIntro(false)
    // Fade in the main app
    setTimeout(() => {
      setAppOpacity(1)
    }, 100)
  }

  // Initialize YouTube player
  useEffect(() => {
    if (showIntro) return // Don't initialize player during intro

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
  }, [showIntro])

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

  // Toggle stories section
  const toggleStories = () => {
    setShowStories(!showStories)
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

  // Run story migration on page load
  useEffect(() => {
    if (typeof window !== "undefined") {
      // Automatically migrate stories from old storage key to new one
      migrateStoriesIfNeeded()
    }
  }, [])

  return (
    <>
      {showIntro && <IntroScreen onComplete={handleIntroComplete} />}

      <div className="transition-opacity duration-1500" style={{ opacity: appOpacity }}>
        <ResponsiveContainer>
          <main className="w-full h-full flex flex-col relative overflow-hidden">
            {/* Fullscreen button - hidden on mobile devices */}
            {!isMobile && (
              <button
                className="absolute top-3 md:top-4 right-3 md:right-4 z-20 w-8 h-8 md:w-10 md:h-10 rounded-full 
                         bg-indigo-900/20 backdrop-blur-sm flex items-center justify-center text-white/90 
                         hover:bg-indigo-800/30 transition-all duration-300
                         border border-indigo-500/20 shadow-lg shadow-indigo-900/5 hover:shadow-indigo-700/10"
                onClick={toggleFullscreen}
                title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              >
                {isFullscreen ? (
                  <Minimize className="w-3.5 h-3.5 md:w-4 md:h-4" />
                ) : (
                  <Maximize className="w-3.5 h-3.5 md:w-4 md:h-4" />
                )}
              </button>
            )}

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

            {/* Story button */}
            <StoryButton isMobile={isMobile} />

            {/* Bottom left control - music button */}
            <div className={`absolute ${isMobile ? "bottom-4 left-4" : "bottom-6 left-6"} z-10`}>
              <div className="group relative">
                <button
                  className={`${isMobile ? "w-9 h-9" : "w-10 h-10 md:w-12 md:h-12"} rounded-full 
                 bg-indigo-900/20 backdrop-blur-sm flex items-center justify-center 
                 text-amber-100/90 transition-all duration-300 animate-breathing
                 border border-indigo-500/20 shadow-lg hover:shadow-xl
                 hover:bg-indigo-800/30 hover:border-indigo-400/30
                 before:absolute before:inset-0 before:rounded-full before:bg-gradient-to-t 
                 before:from-amber-500/5 before:to-indigo-600/10 before:opacity-70 before:z-[-1]`}
                  onClick={togglePlay}
                  aria-label={isPlaying ? "Pause music" : "Play music"}
                >
                  {isPlaying ? (
                    <Pause className={`${isMobile ? "w-3.5 h-3.5" : "w-4 h-4 md:w-5 md:h-5"} text-amber-100/90`} />
                  ) : (
                    <Headphones className={`${isMobile ? "w-3.5 h-3.5" : "w-4 h-4 md:w-5 md:h-5"} text-amber-100/90`} />
                  )}
                  <div className="absolute inset-0 rounded-full bg-amber-400/5 animate-pulse-slow opacity-0 group-hover:opacity-100"></div>
                </button>

                {/* Subtle glow effect */}
                <div className="absolute inset-0 rounded-full bg-amber-300/5 blur-md -z-10"></div>

                {/* Tooltip */}
                {!isMobile && (
                  <div
                    className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 pointer-events-none
                  opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  >
                    <div
                      className="bg-indigo-900/70 text-amber-100/90 px-2.5 py-1 rounded-md shadow-md text-xs whitespace-nowrap
                    font-cormorant italic backdrop-blur-sm"
                    >
                      {isPlaying ? "Pause Music" : "Play Music"}
                    </div>
                    <div className="w-2 h-2 bg-indigo-900/70 rotate-45 absolute -bottom-1 left-1/2 -translate-x-1/2"></div>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom right control - stories toggle */}
            <div className={`absolute ${isMobile ? "bottom-4 right-4" : "bottom-6 right-6"} z-10`}>
              <div className="group relative">
                <button
                  className={`${isMobile ? "w-9 h-9" : "w-10 h-10 md:w-12 md:h-12"} rounded-full 
                 bg-indigo-900/20 backdrop-blur-sm flex items-center justify-center 
                 text-amber-100/90 transition-all duration-300 animate-breathing
                 border border-indigo-500/20 shadow-lg hover:shadow-xl
                 hover:bg-indigo-800/30 hover:border-indigo-400/30
                 before:absolute before:inset-0 before:rounded-full before:bg-gradient-to-t 
                 before:from-amber-500/5 before:to-indigo-600/10 before:opacity-70 before:z-[-1]`}
                  onClick={toggleStories}
                  aria-label="View stories"
                >
                  <span className={`font-cormorant ${isMobile ? "text-base" : "text-lg md:text-xl"}`}>📖</span>
                  <div className="absolute inset-0 rounded-full bg-amber-400/5 animate-pulse-slow opacity-0 group-hover:opacity-100"></div>
                </button>

                {/* Subtle glow effect */}
                <div className="absolute inset-0 rounded-full bg-amber-300/5 blur-md -z-10"></div>

                {/* Tooltip */}
                {!isMobile && (
                  <div
                    className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 pointer-events-none
                  opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  >
                    <div
                      className="bg-indigo-900/70 text-amber-100/90 px-2.5 py-1 rounded-md shadow-md text-xs whitespace-nowrap
                    font-cormorant italic backdrop-blur-sm"
                    >
                      View Stories
                    </div>
                    <div className="w-2 h-2 bg-indigo-900/70 rotate-45 absolute -bottom-1 left-1/2 -translate-x-1/2"></div>
                  </div>
                )}
              </div>
            </div>
          </main>
        </ResponsiveContainer>

        {/* Stories section */}
        <div
          className={`fixed inset-0 z-40 transition-transform duration-500 ease-in-out transform ${
            showStories ? "translate-y-0" : "translate-y-full"
          } overflow-y-auto`}
        >
          <div className="min-h-screen bg-amber-900/95 pt-16 pb-24">
            <button
              onClick={toggleStories}
              className="absolute top-3 md:top-4 right-3 md:right-4 bg-amber-800/40 hover:bg-amber-800/60 
                       text-amber-50 p-1.5 sm:p-2 rounded-full transition-colors shadow-md"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <StoriesSection />
          </div>
        </div>
      </div>
    </>
  )
}
