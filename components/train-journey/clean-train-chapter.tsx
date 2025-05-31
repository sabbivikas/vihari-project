"use client"

import { useState, useEffect, useRef } from "react"
import { CleanNightScenery } from "./clean-night-scenery"
import { RealisticTrain } from "./realistic-train"
import { NightRain } from "./night-rain"
import { Music, Pause, ArrowLeft } from "lucide-react"
import { ResponsiveContainer } from "@/components/responsive-container"

interface CleanTrainChapterProps {
  onBack: () => void
}

export function CleanTrainChapter({ onBack }: CleanTrainChapterProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPlayerReady, setIsPlayerReady] = useState(false)
  const playerRef = useRef<any>(null)

  // Initialize YouTube player
  useEffect(() => {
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
        videoId: "F3RYvO2X0Oo", // Train sounds
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          modestbranding: 1,
          rel: 0,
          loop: 1,
          playlist: "F3RYvO2X0Oo",
        },
        events: {
          onReady: (event) => {
            setIsPlayerReady(true)
            setIsPlaying(true)
            event.target.setVolume(30)
          },
          onStateChange: (event) => {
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

  return (
    <ResponsiveContainer>
      <main className="w-full h-full flex flex-col relative overflow-hidden bg-black">
        {/* Clean minimal controls */}
        <div className="absolute top-6 left-6 z-20">
          <button
            className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white/80 hover:bg-white/20 transition-all duration-300"
            onClick={onBack}
            title="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="absolute top-6 right-6 z-20">
          <button
            className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white/80 hover:bg-white/20 transition-all duration-300"
            onClick={togglePlay}
            disabled={!isPlayerReady}
            title={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Music className="w-4 h-4" />}
          </button>
        </div>

        {/* Clean title */}
        <div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-20">
          <div className="text-white/60 font-cormorant text-sm tracking-wider">Through the Valley</div>
        </div>

        {/* Night scenery with stars */}
        <CleanNightScenery />

        {/* Realistic train */}
        <RealisticTrain />

        {/* Rain effect */}
        <NightRain />
      </main>
    </ResponsiveContainer>
  )
}
