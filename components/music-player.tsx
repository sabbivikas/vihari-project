"use client"

import { useState } from "react"
import { Play, Pause, SkipForward, Volume2, VolumeX } from "lucide-react"

interface MusicPlayerProps {
  isDarkMode: boolean
}

export function MusicPlayer({ isDarkMode }: MusicPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)

  const togglePlay = () => {
    setIsPlaying(!isPlaying)
  }

  const toggleMute = () => {
    setIsMuted(!isMuted)
  }

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={togglePlay}
        className={`p-2 rounded-full transition-colors ${isDarkMode ? "hover:bg-gray-800" : "hover:bg-gray-200"}`}
      >
        {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
      </button>

      <button
        className={`p-2 rounded-full transition-colors ${isDarkMode ? "hover:bg-gray-800" : "hover:bg-gray-200"}`}
      >
        <SkipForward className="w-4 h-4" />
      </button>

      <button
        onClick={toggleMute}
        className={`p-2 rounded-full transition-colors ${isDarkMode ? "hover:bg-gray-800" : "hover:bg-gray-200"}`}
      >
        {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
      </button>

      <div className="text-xs opacity-70">Lo-fi beats</div>
    </div>
  )
}
