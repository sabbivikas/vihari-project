"use client"

import { useState, useEffect } from "react"

interface ClockProps {
  isDark: boolean
}

export function Clock({ isDark }: ClockProps) {
  const [time, setTime] = useState<string>("00:00:00")

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      const hours = now.getHours().toString().padStart(2, "0")
      const minutes = now.getMinutes().toString().padStart(2, "0")
      const seconds = now.getSeconds().toString().padStart(2, "0")
      setTime(`${hours}:${minutes}:${seconds}`)
    }

    updateTime()
    const interval = setInterval(updateTime, 1000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div
      className={`font-mono text-xl tracking-widest transition-colors ${isDark ? "text-white/80" : "text-white/90"}`}
    >
      {time}
    </div>
  )
}
