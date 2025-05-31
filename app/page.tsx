"use client"

import { useState, useEffect, useRef } from "react"
import { RainEffect } from "@/components/rain-effect"
import { StaticCityscape } from "@/components/static-cityscape"
import { MovingClouds } from "@/components/moving-clouds"
import { PassingCars } from "@/components/passing-cars"
import { Music, Pause, Maximize, Minimize, ArrowLeft } from "lucide-react"
import { ResponsiveContainer } from "@/components/responsive-container"
import { WelcomeMessage } from "@/components/welcome-message"
import { DialogueBubbles } from "@/components/dialogue-bubbles"
import { DbInitializer } from "@/components/db-initializer"
import { ChapterSelection } from "@/components/chapter-selection"
import { EnhancedTrainChapter } from "@/components/train-journey/enhanced-train-chapter"

type TimeOfDay = "night"
type Chapter = "selection" | "one" | "two"

// Declare YT as a global type to avoid Typescript errors
declare global {
  interface Window {
    YT: any
    onYouTubeIframeAPIReady: () => void
    globalMusicPlayer: any
  }
}

export default function Home() {
  const [timeOfDay] = useState<TimeOfDay>("night")
  const [isGlobalMusicPlaying, setIsGlobalMusicPlaying] = useState(false)
  const [isGlobalMusicReady, setIsGlobalMusicReady] = useState(false)
  const [userPausedMusic, setUserPausedMusic] = useState(false) // Track if user manually paused
  const [hasAutoStarted, setHasAutoStarted] = useState(false) // Track if auto-start already happened
  const globalPlayerRef = useRef<any>(null)

  // Chapter 1 specific music state
  const [isChapter1Playing, setIsChapter1Playing] = useState(false)
  const [isChapter1Ready, setIsChapter1Ready] = useState(false)
  const chapter1PlayerRef = useRef<any>(null)

  const [isFullscreen, setIsFullscreen] = useState(false)
  const [transitionProgress] = useState(0)
  const [showWelcome, setShowWelcome] = useState(true)
  const [currentChapter, setCurrentChapter] = useState<Chapter>("selection")
  const [appOpacity, setAppOpacity] = useState(0)

  // Initialize Chapter 2 global background music (Updated URL)
  useEffect(() => {
    let initializationTimeout: NodeJS.Timeout

    const loadYouTubeAPI = () => {
      if (!document.getElementById("youtube-api-global")) {
        const tag = document.createElement("script")
        tag.id = "youtube-api-global"
        tag.src = "https://www.youtube.com/iframe_api"
        tag.async = true
        const firstScriptTag = document.getElementsByTagName("script")[0]
        firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag)
      }
    }

    const initializeGlobalPlayer = () => {
      if (globalPlayerRef.current) {
        return
      }

      if (!document.getElementById("youtube-player-global")) {
        const playerDiv = document.createElement("div")
        playerDiv.id = "youtube-player-global"
        playerDiv.style.display = "none"
        document.body.appendChild(playerDiv)
      }

      try {
        globalPlayerRef.current = new window.YT.Player("youtube-player-global", {
          height: "0",
          width: "0",
          videoId: "WAveRnIcXV4", // Updated music for Chapter 2
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            modestbranding: 1,
            rel: 0,
            loop: 1,
            playlist: "WAveRnIcXV4",
          },
          events: {
            onReady: (event) => {
              console.log("Chapter 2 music player ready!")
              setIsGlobalMusicReady(true)
              event.target.setVolume(40)
              window.globalMusicPlayer = globalPlayerRef.current
            },
            onStateChange: (event) => {
              console.log("Chapter 2 player state changed:", event.data)
              // More reliable state tracking
              const YT_STATES = {
                UNSTARTED: -1,
                ENDED: 0,
                PLAYING: 1,
                PAUSED: 2,
                BUFFERING: 3,
                CUED: 5,
              }

              const isPlaying = event.data === YT_STATES.PLAYING
              setIsGlobalMusicPlaying(isPlaying)

              // Only restart if user hasn't manually paused and it's a natural end
              if (event.data === YT_STATES.ENDED && !userPausedMusic) {
                console.log("Stream ended naturally, restarting...")
                setTimeout(() => {
                  try {
                    event.target.playVideo()
                  } catch (e) {
                    console.log("Could not restart ended stream:", e)
                  }
                }, 2000)
              }
            },
            onError: (error) => {
              console.error("Global music player error:", error)
              setIsGlobalMusicReady(false)
              setIsGlobalMusicPlaying(false)
            },
          },
        })
      } catch (error) {
        console.error("Error creating global player:", error)
        initializationTimeout = setTimeout(() => {
          if (window.YT && window.YT.Player) {
            initializeGlobalPlayer()
          }
        }, 2000)
      }
    }

    loadYouTubeAPI()
    window.onYouTubeIframeAPIReady = initializeGlobalPlayer

    if (window.YT && window.YT.Player) {
      initializeGlobalPlayer()
    }

    return () => {
      if (initializationTimeout) {
        clearTimeout(initializationTimeout)
      }
      if (globalPlayerRef.current) {
        try {
          globalPlayerRef.current.destroy()
          globalPlayerRef.current = null
        } catch (error) {
          console.log("Error destroying global player:", error)
        }
      }
    }
  }, [userPausedMusic])

  // Initialize Chapter 1 specific music
  useEffect(() => {
    if (currentChapter !== "one") return

    // Load YouTube API for Chapter 1
    if (!document.getElementById("youtube-api-chapter1")) {
      const tag = document.createElement("script")
      tag.id = "youtube-api-chapter1"
      tag.src = "https://www.youtube.com/iframe_api"
      const firstScriptTag = document.getElementsByTagName("script")[0]
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag)
    }

    // Create YouTube player when API is ready
    window.onYouTubeIframeAPIReady = () => {
      if (!document.getElementById("youtube-player-chapter1")) {
        const playerDiv = document.createElement("div")
        playerDiv.id = "youtube-player-chapter1"
        document.body.appendChild(playerDiv)
      }

      chapter1PlayerRef.current = new window.YT.Player("youtube-player-chapter1", {
        height: "0",
        width: "0",
        videoId: "Dx5qFachd3A", // Chapter 1 specific music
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
            setIsChapter1Ready(true)
            setIsChapter1Playing(true)
            event.target.setVolume(50)
          },
          onStateChange: (event) => {
            setIsChapter1Playing(event.data === window.YT.PlayerState.PLAYING)
          },
        },
      })
    }

    if (window.YT && window.YT.Player) {
      window.onYouTubeIframeAPIReady()
    }

    return () => {
      if (chapter1PlayerRef.current) {
        chapter1PlayerRef.current.destroy()
      }
    }
  }, [currentChapter])

  // Auto-play Chapter 2 music ONLY on initial entry (not after manual pause)
  useEffect(() => {
    if (
      currentChapter === "two" &&
      isGlobalMusicReady &&
      !isGlobalMusicPlaying &&
      !userPausedMusic &&
      !hasAutoStarted &&
      globalPlayerRef.current
    ) {
      const timer = setTimeout(() => {
        try {
          console.log("Auto-starting Chapter 2 music (initial entry)")
          globalPlayerRef.current.playVideo()
          setHasAutoStarted(true)
        } catch (error) {
          console.log("Error auto-playing Chapter 2 music:", error)
        }
      }, 1500)

      return () => clearTimeout(timer)
    }
  }, [currentChapter, isGlobalMusicReady, isGlobalMusicPlaying, userPausedMusic, hasAutoStarted])

  // Reset states when leaving Chapter 2
  useEffect(() => {
    if (currentChapter !== "two") {
      setUserPausedMusic(false)
      setHasAutoStarted(false)
    }
  }, [currentChapter])

  const handleWelcomeComplete = () => {
    setShowWelcome(false)
    setTimeout(() => {
      setCurrentChapter("selection")
      setAppOpacity(1)
    }, 100)
  }

  const handleChapterSelect = (chapter: "one" | "two") => {
    setCurrentChapter(chapter)
  }

  const handleBackToSelection = () => {
    setCurrentChapter("selection")
  }

  // Chapter 1 music toggle
  const toggleChapter1Music = () => {
    if (!chapter1PlayerRef.current || !isChapter1Ready) return

    if (isChapter1Playing) {
      chapter1PlayerRef.current.pauseVideo()
    } else {
      chapter1PlayerRef.current.playVideo()
    }
    setIsChapter1Playing(!isChapter1Playing)
  }

  // Chapter 2 music toggle - ENHANCED with better play functionality
  const toggleGlobalMusic = () => {
    console.log("Chapter 2 music toggle clicked")
    console.log("Player ready:", isGlobalMusicReady)
    console.log("Currently playing:", isGlobalMusicPlaying)
    console.log("Player exists:", !!globalPlayerRef.current)

    if (!globalPlayerRef.current || !isGlobalMusicReady) {
      console.log("Player not ready, cannot toggle")
      return
    }

    try {
      const currentState = globalPlayerRef.current.getPlayerState()
      console.log("Current YouTube player state:", currentState)

      if (isGlobalMusicPlaying) {
        // Currently playing - pause it and mark as user-paused
        console.log("Pausing Chapter 2 music (user action)")
        globalPlayerRef.current.pauseVideo()
        setIsGlobalMusicPlaying(false)
        setUserPausedMusic(true) // Prevent auto-restart
      } else {
        // Currently paused - play it with enhanced retry logic
        console.log("Playing Chapter 2 music (user action)")

        // Try multiple approaches to start playback
        const attemptPlay = async () => {
          try {
            // Method 1: Direct play
            await globalPlayerRef.current.playVideo()
            console.log("Direct play successful")
          } catch (error) {
            console.log("Direct play failed, trying alternative methods:", error)

            // Method 2: Seek to current time and play
            try {
              const currentTime = globalPlayerRef.current.getCurrentTime() || 0
              globalPlayerRef.current.seekTo(currentTime, true)
              await globalPlayerRef.current.playVideo()
              console.log("Seek and play successful")
            } catch (error2) {
              console.log("Seek and play failed:", error2)

              // Method 3: Load video and play
              try {
                globalPlayerRef.current.loadVideoById("WAveRnIcXV4")
                setTimeout(() => {
                  globalPlayerRef.current.playVideo()
                  console.log("Load and play attempted")
                }, 1000)
              } catch (error3) {
                console.log("Load and play failed:", error3)
              }
            }
          }
        }

        attemptPlay()
        setIsGlobalMusicPlaying(true)
        setUserPausedMusic(false) // Allow natural restarts again

        // Verify playback started after a short delay
        setTimeout(() => {
          try {
            const newState = globalPlayerRef.current.getPlayerState()
            console.log("Player state after play attempt:", newState)
            if (newState !== 1) {
              // Not playing
              console.log("Playback verification failed, trying once more")
              globalPlayerRef.current.playVideo()
            }
          } catch (e) {
            console.log("Verification check failed:", e)
          }
        }, 2000)
      }
    } catch (error) {
      console.error("Error toggling Chapter 2 music:", error)

      // Fallback: Try to reinitialize the player
      console.log("Attempting to reinitialize player...")
      setIsGlobalMusicReady(false)

      setTimeout(() => {
        try {
          if (globalPlayerRef.current) {
            globalPlayerRef.current.destroy()
            globalPlayerRef.current = null
          }

          // Trigger re-initialization
          const playerDiv = document.getElementById("youtube-player-global")
          if (playerDiv) {
            playerDiv.remove()
          }

          // Re-create player
          const newPlayerDiv = document.createElement("div")
          newPlayerDiv.id = "youtube-player-global"
          newPlayerDiv.style.display = "none"
          document.body.appendChild(newPlayerDiv)

          globalPlayerRef.current = new window.YT.Player("youtube-player-global", {
            height: "0",
            width: "0",
            videoId: "WAveRnIcXV4",
            playerVars: {
              autoplay: 1, // Auto-start after reinit
              controls: 0,
              disablekb: 1,
              fs: 0,
              iv_load_policy: 3,
              modestbranding: 1,
              rel: 0,
              loop: 1,
              playlist: "WAveRnIcXV4",
            },
            events: {
              onReady: (event) => {
                console.log("Reinitialized player ready!")
                setIsGlobalMusicReady(true)
                event.target.setVolume(40)
                event.target.playVideo()
                setIsGlobalMusicPlaying(true)
                setUserPausedMusic(false)
              },
              onStateChange: (event) => {
                const isPlaying = event.data === 1
                setIsGlobalMusicPlaying(isPlaying)
              },
            },
          })
        } catch (reinitError) {
          console.error("Reinitialization failed:", reinitError)
        }
      }, 1000)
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

  if (showWelcome) {
    return <WelcomeMessage onComplete={handleWelcomeComplete} />
  }

  if (currentChapter === "selection") {
    return (
      <div className="transition-opacity duration-1500" style={{ opacity: appOpacity }}>
        <ChapterSelection onChapterSelect={handleChapterSelect} />
      </div>
    )
  }

  if (currentChapter === "two") {
    return (
      <EnhancedTrainChapter
        onBack={handleBackToSelection}
        onMusicToggle={toggleGlobalMusic}
        isMusicPlaying={isGlobalMusicPlaying}
        isMusicReady={isGlobalMusicReady}
      />
    )
  }

  // Chapter One (City Bus Stop) - with its own music system and NO TITLE
  return (
    <div className="transition-opacity duration-1500" style={{ opacity: appOpacity }}>
      <ResponsiveContainer>
        <DbInitializer />
        <main className="w-full h-full flex flex-col relative overflow-hidden">
          <button
            className="absolute top-4 left-4 z-20 w-10 h-10 md:w-12 md:h-12 rounded-full bg-black/20 backdrop-blur-sm flex items-center justify-center text-white/80 hover:bg-black/30 transition-colors"
            onClick={handleBackToSelection}
            title="Back to chapter selection"
          >
            <ArrowLeft className="w-4 h-4 md:w-5 md:h-5" />
          </button>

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

          <StaticCityscape timeOfDay={timeOfDay} weather="rain" transitionProgress={transitionProgress} />
          <MovingClouds timeOfDay={timeOfDay} speed={1.5} transitionProgress={transitionProgress} />
          <PassingCars timeOfDay={timeOfDay} />
          <RainEffect />
          <DialogueBubbles timeOfDay={timeOfDay} />

          {/* Chapter 1 specific music button */}
          <div className="absolute bottom-0 right-0 z-10 p-4 md:p-6 flex justify-end items-end">
            <button
              className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-black/20 backdrop-blur-sm flex items-center justify-center text-white/80 hover:bg-black/30 transition-colors"
              onClick={toggleChapter1Music}
              disabled={!isChapter1Ready}
              title={isChapter1Playing ? "Pause music" : "Play music"}
            >
              {isChapter1Playing ? (
                <Pause className="w-4 h-4 md:w-5 md:h-5" />
              ) : (
                <Music className="w-4 h-4 md:w-5 md:h-5" />
              )}
            </button>
          </div>
        </main>
      </ResponsiveContainer>
    </div>
  )
}
