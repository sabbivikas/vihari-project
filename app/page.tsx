"use client"

import { useState, useEffect, useRef } from "react"
import { RainEffect } from "@/components/rain-effect"
import { SnowEffect } from "@/components/snow-effect"
import { ScrollingCityscape } from "@/components/scrolling-cityscape"
import { WalkingHuman } from "@/components/walking-human"
import { Cloud, Music, Pause, Sun, Moon } from "lucide-react"

type WeatherType = "clear" | "rain" | "snow"
type TimeOfDay = "day" | "night"

// Declare YT as a global type to avoid Typescript errors
declare global {
  interface Window {
    YT: any
    onYouTubeIframeAPIReady: () => void
  }
}

export default function Home() {
  const [weather, setWeather] = useState<WeatherType>("clear")
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>("day")
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPlayerReady, setIsPlayerReady] = useState(false)
  const [isAutoMode, setIsAutoMode] = useState(true)
  const playerRef = useRef<any>(null)
  const weatherIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Auto-detect time of day on initial load and update every minute
  useEffect(() => {
    const updateTimeOfDay = () => {
      const hours = new Date().getHours()
      if (hours >= 6 && hours < 18) {
        setTimeOfDay("day")
      } else {
        setTimeOfDay("night")
      }
    }

    // Initial update
    updateTimeOfDay()

    // Update every minute
    const interval = setInterval(updateTimeOfDay, 60000)

    return () => clearInterval(interval)
  }, [])

  // Simulate weather changes automatically without geolocation
  useEffect(() => {
    if (!isAutoMode) {
      if (weatherIntervalRef.current) {
        clearInterval(weatherIntervalRef.current)
        weatherIntervalRef.current = null
      }
      return
    }

    // Initial random weather
    const randomWeather = () => {
      const weathers: WeatherType[] = ["clear", "rain", "snow"]
      const randomIndex = Math.floor(Math.random() * weathers.length)
      return weathers[randomIndex]
    }

    setWeather(randomWeather())

    // Change weather every 3-5 minutes
    const changeWeatherRandomly = () => {
      const currentWeather = weather
      let newWeather = currentWeather

      // Make sure we get a different weather
      while (newWeather === currentWeather) {
        newWeather = randomWeather()
      }

      setWeather(newWeather)
    }

    // Set interval for weather changes (between 3-5 minutes)
    const intervalTime = (3 + Math.random() * 2) * 60 * 1000
    weatherIntervalRef.current = setInterval(changeWeatherRandomly, intervalTime)

    return () => {
      if (weatherIntervalRef.current) {
        clearInterval(weatherIntervalRef.current)
      }
    }
  }, [isAutoMode, weather])

  // Initialize YouTube player
  useEffect(() => {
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
  }, [])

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

  // Toggle weather
  const toggleWeather = () => {
    setIsAutoMode(false)
    if (weather === "clear") setWeather("rain")
    else if (weather === "rain") setWeather("snow")
    else setWeather("clear")
  }

  // Toggle auto mode
  const toggleAutoMode = () => {
    setIsAutoMode(!isAutoMode)
  }

  // Toggle time of day manually
  const toggleTimeOfDay = () => {
    setTimeOfDay(timeOfDay === "day" ? "night" : "day")
  }

  return (
    <main className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Scrolling cityscape background */}
      <ScrollingCityscape timeOfDay={timeOfDay} />

      {/* Walking human figure */}
      <WalkingHuman timeOfDay={timeOfDay} />

      {/* Weather effects */}
      {weather === "rain" && <RainEffect />}
      {weather === "snow" && <SnowEffect />}

      {/* Bottom controls */}
      <div className="absolute bottom-0 left-0 right-0 z-10 p-6 flex justify-between items-end">
        <div className="flex gap-3">
          {/* Weather button */}
          <button
            className="w-12 h-12 rounded-full bg-black/20 backdrop-blur-sm flex items-center justify-center text-white/80 hover:bg-black/30 transition-colors"
            onClick={toggleWeather}
            title={isAutoMode ? "Auto weather (click to change)" : "Manual weather"}
          >
            <Cloud className={`w-5 h-5 ${isAutoMode ? "text-green-300" : ""}`} />
          </button>

          {/* Day/Night button */}
          <button
            className="w-12 h-12 rounded-full bg-black/20 backdrop-blur-sm flex items-center justify-center text-white/80 hover:bg-black/30 transition-colors"
            onClick={toggleTimeOfDay}
            title="Toggle day/night manually"
          >
            {timeOfDay === "day" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {/* Auto mode toggle */}
          <button
            className={`px-4 h-12 rounded-full ${
              isAutoMode ? "bg-green-600/40" : "bg-black/20"
            } backdrop-blur-sm flex items-center justify-center text-white/80 hover:bg-black/30 transition-colors`}
            onClick={toggleAutoMode}
            title={isAutoMode ? "Auto mode on" : "Auto mode off"}
          >
            <span className="text-sm">Auto</span>
          </button>
        </div>

        {/* Music button */}
        <button
          className="w-12 h-12 rounded-full bg-black/20 backdrop-blur-sm flex items-center justify-center text-white/80 hover:bg-black/30 transition-colors"
          onClick={togglePlay}
        >
          {isPlaying ? <Pause className="w-5 h-5" /> : <Music className="w-5 h-5" />}
        </button>
      </div>
    </main>
  )
}
