"use client"

import { useState, useEffect, useRef } from "react"
import { EnhancedNaturalScenery } from "./enhanced-natural-scenery"
import { RealisticTrain } from "./realistic-train"
import { Music, Pause, Maximize, Minimize, ArrowLeft, Sun, Moon } from "lucide-react"
import { ResponsiveContainer } from "@/components/responsive-container"
import { useDayNightCycle } from "@/hooks/use-day-night-cycle"

interface TrainChapterProps {
  onBack: () => void
}

// Declare YT as a global type to avoid Typescript errors
declare global {
  interface Window {
    YT: any
    onYouTubeIframeAPIReady: () => void
  }
}

export function TrainChapter({ onBack }: TrainChapterProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPlayerReady, setIsPlayerReady] = useState(false)
  const playerRef = useRef<any>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // Use 12-hour day/night cycle (can be toggled to real-time)
  const { timeOfDay, cycleProgress, transitionProgress, sunPosition, currentHour } = useDayNightCycle({
    cycleDurationMs: 120000, // 2 minutes for demo (change to 43200000 for real 12 hours)
    startTime: "day",
    realTime: false, // Set to true for real-time 12-hour cycle
  })

  // Initialize YouTube player with enhanced train/nature sounds
  useEffect(() => {
    const initializePlayer = async () => {
      setIsLoading(true)

      // Load YouTube API
      if (!document.getElementById("youtube-api-train")) {
        const tag = document.createElement("script")
        tag.id = "youtube-api-train"
        tag.src = "https://www.youtube.com/iframe_api"
        const firstScriptTag = document.getElementsByTagName("script")[0]
        firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag)
      }

      // Create YouTube player when API is ready
      window.onYouTubeIframeAPIReady = () => {
        if (!document.getElementById("youtube-player-train")) {
          const playerDiv = document.createElement("div")
          playerDiv.id = "youtube-player-train"
          playerDiv.style.display = "none"
          document.body.appendChild(playerDiv)
        }

        playerRef.current = new window.YT.Player("youtube-player-train", {
          height: "0",
          width: "0",
          videoId: "F3RYvO2X0Oo", // Enhanced train journey sounds
          playerVars: {
            autoplay: 1,
            controls: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            modestbranding: 1,
            rel: 0,
            loop: 1,
            playlist: "F3RYvO2X0Oo", // Loop the same video
          },
          events: {
            onReady: (event) => {
              setIsPlayerReady(true)
              setIsPlaying(true)
              event.target.setVolume(35)
              setIsLoading(false)
            },
            onStateChange: (event) => {
              setIsPlaying(event.data === window.YT.PlayerState.PLAYING)
            },
            onError: () => {
              setIsLoading(false)
            },
          },
        })
      }

      // If YouTube API is already loaded, initialize player directly
      if (window.YT && window.YT.Player) {
        window.onYouTubeIframeAPIReady()
      }
    }

    initializePlayer()

    // Cleanup
    return () => {
      if (playerRef.current) {
        try {
          playerRef.current.destroy()
        } catch (error) {
          console.log("Error destroying player:", error)
        }
      }
    }
  }, [])

  // Toggle play/pause
  const togglePlay = () => {
    if (!playerRef.current || !isPlayerReady) return

    try {
      if (isPlaying) {
        playerRef.current.pauseVideo()
      } else {
        playerRef.current.playVideo()
      }
      setIsPlaying(!isPlaying)
    } catch (error) {
      console.log("Error controlling player:", error)
    }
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

  // Format time for display
  const formatTime = (hour: number) => {
    if (hour === 0) return "12:00 AM"
    if (hour < 12) return `${hour}:00 AM`
    if (hour === 12) return "12:00 PM"
    return `${hour - 12}:00 PM`
  }

  return (
    <ResponsiveContainer>
      <main className="w-full h-full flex flex-col relative overflow-hidden">
        {/* Loading overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-30 flex items-center justify-center">
            <div className="text-white font-cormorant text-xl">Loading journey...</div>
          </div>
        )}

        {/* Back button */}
        <button
          className="absolute top-4 left-4 z-20 w-12 h-12 rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center text-white/80 hover:bg-black/40 transition-all duration-300 hover:scale-105"
          onClick={onBack}
          title="Back to chapter selection"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        {/* Fullscreen button */}
        <button
          className="absolute top-4 right-4 z-20 w-12 h-12 rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center text-white/80 hover:bg-black/40 transition-all duration-300 hover:scale-105"
          onClick={toggleFullscreen}
          title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
        >
          {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
        </button>

        {/* Chapter title */}
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-20">
          <div className="bg-black/30 backdrop-blur-sm rounded-full px-8 py-3 border border-white/20">
            <h1 className="font-cormorant text-white/90 text-xl font-light tracking-wide">
              Chapter 2: Through the Valley
            </h1>
          </div>
        </div>

        {/* Enhanced Day/Night indicator */}
        <div className="absolute top-20 right-4 z-20">
          <div className="bg-black/30 backdrop-blur-sm rounded-xl px-6 py-4 border border-white/20 min-w-[200px]">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                {timeOfDay === "day" ? (
                  <Sun className="w-5 h-5 text-yellow-400" />
                ) : (
                  <Moon className="w-5 h-5 text-blue-300" />
                )}
                <span className="text-white/90 font-cormorant text-lg capitalize">{timeOfDay}</span>
              </div>
              <span className="text-white/70 font-cormorant text-sm">{formatTime(currentHour)}</span>
            </div>

            {/* Cycle progress bar */}
            <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-1000 ${
                  timeOfDay === "day"
                    ? "bg-gradient-to-r from-yellow-400 to-orange-400"
                    : "bg-gradient-to-r from-blue-400 to-purple-400"
                }`}
                style={{ width: `${cycleProgress * 100}%` }}
              />
            </div>

            {/* Transition indicator */}
            {transitionProgress > 0 && (
              <div className="mt-2 text-white/60 font-cormorant text-xs text-center">
                Transitioning to {timeOfDay === "day" ? "night" : "day"}...
              </div>
            )}
          </div>
        </div>

        {/* Enhanced natural scenery background */}
        <EnhancedNaturalScenery
          timeOfDay={timeOfDay}
          transitionProgress={transitionProgress}
          sunPosition={sunPosition}
          currentHour={currentHour}
        />

        {/* Realistic moving train */}
        <RealisticTrain timeOfDay={timeOfDay} />

        {/* Enhanced bottom controls */}
        <div className="absolute bottom-0 right-0 z-10 p-6 flex justify-end items-end gap-4">
          {/* Music control */}
          <button
            className="w-14 h-14 rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center text-white/80 hover:bg-black/40 transition-all duration-300 hover:scale-105 border border-white/20"
            onClick={togglePlay}
            disabled={!isPlayerReady}
            title={isPlaying ? "Pause ambient sounds" : "Play ambient sounds"}
          >
            {isPlaying ? <Pause className="w-6 h-6" /> : <Music className="w-6 h-6" />}
          </button>
        </div>

        {/* Journey progress indicator */}
        <div className="absolute bottom-6 left-6 z-20">
          <div className="bg-black/30 backdrop-blur-sm rounded-lg px-4 py-3 border border-white/20">
            <div className="text-white/80 font-cormorant text-sm mb-1">Journey Progress</div>
            <div className="w-32 h-1 bg-white/20 rounded-full">
              <div
                className="h-full bg-gradient-to-r from-green-400 to-blue-400 rounded-full transition-all duration-1000"
                style={{ width: `${cycleProgress * 50 + (timeOfDay === "night" ? 50 : 0)}%` }}
              />
            </div>
            <div className="text-white/60 font-cormorant text-xs mt-1">
              {Math.round(cycleProgress * 50 + (timeOfDay === "night" ? 50 : 0))}% complete
            </div>
          </div>
        </div>
      </main>
    </ResponsiveContainer>
  )
}
