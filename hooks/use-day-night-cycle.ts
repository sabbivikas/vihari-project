"use client"

import { useState, useEffect } from "react"

interface DayNightCycleOptions {
  cycleDurationMs?: number // Duration of full day/night cycle in milliseconds
  startTime?: "day" | "night"
  realTime?: boolean // Use real 12-hour cycle
}

export function useDayNightCycle({
  cycleDurationMs = 43200000, // 12 hours in milliseconds
  startTime = "day",
  realTime = false,
}: DayNightCycleOptions = {}) {
  const [timeOfDay, setTimeOfDay] = useState<"day" | "night">(startTime)
  const [cycleProgress, setCycleProgress] = useState(0) // 0-1, progress through current phase
  const [transitionProgress, setTransitionProgress] = useState(0) // 0-1, progress of transition
  const [sunPosition, setSunPosition] = useState(0) // 0-1, sun position across sky
  const [currentHour, setCurrentHour] = useState(12) // 0-23 hour format

  useEffect(() => {
    const startTimestamp = Date.now()
    const halfCycle = cycleDurationMs / 2 // Time for day or night phase

    const updateCycle = () => {
      let elapsed: number
      let totalProgress: number

      if (realTime) {
        // Use actual time of day
        const now = new Date()
        const hours = now.getHours()
        const minutes = now.getMinutes()
        const seconds = now.getSeconds()

        // Convert to 0-1 progress through 24-hour day
        totalProgress = (hours + minutes / 60 + seconds / 3600) / 24
        setCurrentHour(hours)
      } else {
        // Use accelerated cycle
        elapsed = Date.now() - startTimestamp
        totalProgress = (elapsed % cycleDurationMs) / cycleDurationMs

        // Calculate virtual hour (0-23)
        const virtualHour = Math.floor(totalProgress * 24)
        setCurrentHour(virtualHour)
      }

      // Determine if we're in day or night phase (6 AM to 6 PM is day)
      const dayStart = 6 / 24 // 6 AM
      const dayEnd = 18 / 24 // 6 PM

      const isDay = totalProgress >= dayStart && totalProgress < dayEnd
      const currentTimeOfDay = isDay ? "day" : "night"

      // Calculate progress within current phase (0-1)
      let phaseProgress: number
      if (isDay) {
        phaseProgress = (totalProgress - dayStart) / (dayEnd - dayStart)
      } else {
        if (totalProgress >= dayEnd) {
          phaseProgress = (totalProgress - dayEnd) / (1 - dayEnd + dayStart)
        } else {
          phaseProgress = (totalProgress + 1 - dayEnd) / (1 - dayEnd + dayStart)
        }
      }

      // Calculate sun position (0 = sunrise, 0.5 = noon, 1 = sunset)
      let sunPos: number
      if (isDay) {
        sunPos = phaseProgress
      } else {
        sunPos = phaseProgress > 0.5 ? 0 : 1 // Moon position
      }

      // Calculate transition progress (smooth transition between phases)
      const transitionZone = 0.15 // 15% of phase is transition
      let transitionProg = 0

      if (phaseProgress < transitionZone) {
        // Transitioning into this phase
        transitionProg = 1 - phaseProgress / transitionZone
      } else if (phaseProgress > 1 - transitionZone) {
        // Transitioning out of this phase
        transitionProg = (phaseProgress - (1 - transitionZone)) / transitionZone
      }

      setTimeOfDay(currentTimeOfDay)
      setCycleProgress(phaseProgress)
      setTransitionProgress(transitionProg)
      setSunPosition(sunPos)
    }

    // Update immediately
    updateCycle()

    // Update every second for smooth transitions
    const interval = setInterval(updateCycle, 1000)

    return () => clearInterval(interval)
  }, [cycleDurationMs, startTime, realTime])

  return {
    timeOfDay,
    cycleProgress,
    transitionProgress,
    sunPosition,
    currentHour,
    isTransitioning: transitionProgress > 0,
  }
}
