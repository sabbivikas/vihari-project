"use client"

import { useState, useEffect, useRef } from "react"
import { Volume2, VolumeX, Music } from "lucide-react"

interface GlobalMusicPlayerProps {
  autoStart?: boolean
  showControls?: boolean
}

export function GlobalMusicPlayer({ autoStart = true, showControls = true }: GlobalMusicPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [volume, setVolume] = useState(30) // Start at 30% volume
  const [isPlayerReady, setIsPlayerReady] = useState(false)
  const playerRef = useRef<any>(null)
  const [showVolumeSlider, setShowVolumeSlider] = useState(false)

  useEffect(() => {
    // Load YouTube API for global background music
    if (!document.getElementById("youtube-api-global")) {
      const tag = document.createElement("script")
      tag.id = "youtube-api-global"
      tag.src = "https://www.youtube.com/iframe_api"
      tag.async = true
      const firstScriptTag = document.getElementsByTagName("script")[0]
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag)
    }

    // Create YouTube player when API is ready
    const initializeGlobalPlayer = () => {
      if (!document.getElementById("youtube-player-global")) {
        const playerDiv = document.createElement("div")
        playerDiv.id = "youtube-player-global"
        playerDiv.style.display = "none"
        document.body.appendChild(playerDiv)
      }

      playerRef.current = new window.YT.Player("youtube-player-global", {
        height: "0",
        width: "0",
        videoId: "jfKfPfyJRdk", // Lofi hip hop - copyright free ambient music
        playerVars: {
          autoplay: autoStart ? 1 : 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          modestbranding: 1,
          rel: 0,
          loop: 1,
          playlist: "jfKfPfyJRdk", // Loop the same video
        },
        events: {
          onReady: (event) => {
            setIsPlayerReady(true)
            if (autoStart) {
              setIsPlaying(true)
              event.target.setVolume(volume)
            }
          },
          onStateChange: (event) => {
            setIsPlaying(event.data === window.YT.PlayerState.PLAYING)
          },
          onError: () => {
            console.log("Global music player error - continuing without background music")
          },
        },
      })
    }

    // Set up the global callback
    if (!window.onYouTubeIframeAPIReady) {
      window.onYouTubeIframeAPIReady = initializeGlobalPlayer
    } else {
      // If callback already exists, chain it
      const existingCallback = window.onYouTubeIframeAPIReady
      window.onYouTubeIframeAPIReady = () => {
        existingCallback()
        initializeGlobalPlayer()
      }
    }

    // If YouTube API is already loaded, initialize player directly
    if (window.YT && window.YT.Player) {
      initializeGlobalPlayer()
    }

    // Cleanup
    return () => {
      if (playerRef.current) {
        try {
          playerRef.current.destroy()
        } catch (error) {
          console.log("Error destroying global player:", error)
        }
      }
    }
  }, [autoStart, volume])

  // Update volume when volume state changes
  useEffect(() => {
    if (playerRef.current && isPlayerReady) {
      try {
        playerRef.current.setVolume(isMuted ? 0 : volume)
      } catch (error) {
        console.log("Error setting volume:", error)
      }
    }
  }, [volume, isMuted, isPlayerReady])

  const togglePlay = () => {
    if (!playerRef.current || !isPlayerReady) return

    try {
      if (isPlaying) {
        playerRef.current.pauseVideo()
      } else {
        playerRef.current.playVideo()
      }
    } catch (error) {
      console.log("Error controlling global player:", error)
    }
  }

  const toggleMute = () => {
    setIsMuted(!isMuted)
  }

  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume)
    if (newVolume > 0) {
      setIsMuted(false)
    }
  }

  if (!showControls) {
    return null
  }

  return (
    <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50">
      <div className="bg-black/20 backdrop-blur-sm rounded-full px-4 py-2 border border-white/20 flex items-center gap-3">
        {/* Music indicator */}
        <div className="flex items-center gap-2">
          <Music className="w-4 h-4 text-white/70" />
          <span className="text-white/70 text-sm font-cormorant">ambient</span>
        </div>

        {/* Play/Pause button */}
        <button
          onClick={togglePlay}
          disabled={!isPlayerReady}
          className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/80 hover:bg-white/20 transition-colors disabled:opacity-50"
          title={isPlaying ? "Pause ambient music" : "Play ambient music"}
        >
          {isPlaying ? (
            <div className="w-2 h-2 bg-white/80 rounded-full"></div>
          ) : (
            <div className="w-0 h-0 border-l-[6px] border-l-white/80 border-t-[3px] border-t-transparent border-b-[3px] border-b-transparent ml-0.5"></div>
          )}
        </button>

        {/* Volume controls */}
        <div
          className="relative flex items-center gap-2"
          onMouseEnter={() => setShowVolumeSlider(true)}
          onMouseLeave={() => setShowVolumeSlider(false)}
        >
          <button
            onClick={toggleMute}
            className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/80 hover:bg-white/20 transition-colors"
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          {/* Volume slider */}
          {showVolumeSlider && (
            <div className="absolute left-full ml-2 top-1/2 transform -translate-y-1/2 bg-black/40 backdrop-blur-sm rounded-full px-3 py-2 border border-white/20">
              <input
                type="range"
                min="0"
                max="100"
                value={isMuted ? 0 : volume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                className="w-20 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer slider"
                style={{
                  background: `linear-gradient(to right, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0.6) ${isMuted ? 0 : volume}%, rgba(255,255,255,0.2) ${isMuted ? 0 : volume}%, rgba(255,255,255,0.2) 100%)`,
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
