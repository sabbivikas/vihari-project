"use client"

import { Sun, Moon, Cloud, CloudRain, CloudSnow } from "lucide-react"

interface WeatherControlsProps {
  weather: "clear" | "rain" | "snow"
  setWeather: (weather: "clear" | "rain" | "snow") => void
  timeOfDay: "day" | "night"
  setTimeOfDay: (time: "day" | "night") => void
  isDark: boolean
}

export function WeatherControls({ weather, setWeather, timeOfDay, setTimeOfDay, isDark }: WeatherControlsProps) {
  return (
    <div className="flex flex-col gap-4 items-start">
      <div className="p-2 rounded-full backdrop-blur-sm bg-black/20">
        <div className="flex gap-2">
          <button
            onClick={() => setTimeOfDay("day")}
            className={`p-2 rounded-full transition-all ${
              timeOfDay === "day" ? "bg-white/20 text-white" : "text-white/50"
            }`}
            title="Day mode"
          >
            <Sun className="w-5 h-5" />
          </button>
          <button
            onClick={() => setTimeOfDay("night")}
            className={`p-2 rounded-full transition-all ${
              timeOfDay === "night" ? "bg-white/20 text-white" : "text-white/50"
            }`}
            title="Night mode"
          >
            <Moon className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="p-2 rounded-full backdrop-blur-sm bg-black/20">
        <div className="flex gap-2">
          <button
            onClick={() => setWeather("clear")}
            className={`p-2 rounded-full transition-all ${
              weather === "clear" ? "bg-white/20 text-white" : "text-white/50"
            }`}
            title="Clear weather"
          >
            <Cloud className="w-5 h-5" />
            <span className="sr-only">Clear</span>
          </button>
          <button
            onClick={() => setWeather("rain")}
            className={`p-2 rounded-full transition-all ${
              weather === "rain" ? "bg-white/20 text-white" : "text-white/50"
            }`}
            title="Rain effect"
          >
            <CloudRain className="w-5 h-5" />
            <span className="sr-only">Rain</span>
          </button>
          <button
            onClick={() => setWeather("snow")}
            className={`p-2 rounded-full transition-all ${
              weather === "snow" ? "bg-white/20 text-white" : "text-white/50"
            }`}
            title="Snow effect"
          >
            <CloudSnow className="w-5 h-5" />
            <span className="sr-only">Snow</span>
          </button>
        </div>
      </div>
    </div>
  )
}
