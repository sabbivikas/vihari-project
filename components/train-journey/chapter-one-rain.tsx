"use client"

import { useEffect, useRef } from "react"

export function ChapterOneRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d", { alpha: true })
    if (!ctx) return

    // Fix canvas sizing
    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    resizeCanvas()
    window.addEventListener("resize", resizeCanvas)

    // Enhanced natural rain system
    const raindrops: Array<{
      x: number
      y: number
      length: number
      opacity: number
      speed: number
      angle: number
      thickness: number
      wind: number
      naturalVariation: number
    }> = []

    // Wind system for natural movement
    let windStrength = 0
    let windDirection = 1
    let windTimer = 0

    // Get logical canvas dimensions helper
    const getCanvasDimensions = () => {
      const width = Number.parseInt(canvas.dataset.logicalWidth || "0") || window.innerWidth
      const height = Number.parseInt(canvas.dataset.logicalHeight || "0") || window.innerHeight
      return { width, height }
    }

    // Create natural rain drops with more variation
    const createRaindrops = () => {
      const { width, height } = getCanvasDimensions()
      raindrops.length = 0

      // Adaptive density based on screen size for better performance
      const density = Math.min(Math.floor((width * height) / 15000), 180)

      for (let i = 0; i < density; i++) {
        raindrops.push({
          x: Math.random() * (width + 300) - 150, // Extended spawn area
          y: Math.random() * height,
          length: Math.random() * 18 + 12, // More varied lengths
          opacity: Math.random() * 0.12 + 0.08, // Subtle opacity
          speed: Math.random() * 18 + 20, // Natural speed variation
          angle: Math.random() * 0.15 - 0.075, // Natural angle variation
          thickness: Math.random() * 0.8 + 0.8, // Varied thickness
          wind: Math.random() * 0.7 + 0.3, // Wind effect variation
          naturalVariation: Math.random() * 0.02 + 0.01, // Individual movement
        })
      }
    }

    createRaindrops()

    // Performance optimization
    let frameCount = 0
    const RAIN_UPDATE_INTERVAL = 1

    // Animation loop with enhanced natural effects
    const animate = () => {
      const { width, height } = getCanvasDimensions()
      frameCount++

      ctx.clearRect(0, 0, width, height)

      // Update wind system for natural variation
      windTimer += 0.025
      windStrength = Math.sin(windTimer) * 0.6 + Math.sin(windTimer * 1.7) * 0.4
      if (Math.random() < 0.0008) {
        windDirection *= -1 // Occasional wind direction change
      }

      // Enhanced rain rendering with natural effects
      ctx.lineCap = "round"
      ctx.globalCompositeOperation = "source-over"

      // Draw rain with natural variation
      for (let i = 0; i < raindrops.length; i++) {
        const drop = raindrops[i]

        // Apply natural wind and movement effects
        const windEffect = windStrength * windDirection * drop.wind
        const naturalDrift = Math.sin(frameCount * drop.naturalVariation + i * 0.1) * 0.3

        // Calculate drop position with natural physics
        const dropX = drop.x + windEffect + naturalDrift
        const dropY = drop.y
        const dropEndX = dropX + Math.sin(drop.angle) * drop.length + windEffect * 0.4
        const dropEndY = dropY + Math.cos(drop.angle) * drop.length

        // Set individual drop properties with natural opacity variation
        const naturalOpacity = drop.opacity * (0.8 + Math.sin(frameCount * 0.02 + i * 0.05) * 0.2)
        ctx.strokeStyle = `rgba(180, 200, 240, ${naturalOpacity})`
        ctx.lineWidth = drop.thickness

        // Draw raindrop
        ctx.beginPath()
        ctx.moveTo(dropX, dropY)
        ctx.lineTo(dropEndX, dropEndY)
        ctx.stroke()

        // Update drop position with natural physics
        drop.y += drop.speed + Math.sin(frameCount * 0.01 + i * 0.02) * 0.5
        drop.x += windEffect * 0.15 + naturalDrift * 0.1

        // Add slight horizontal drift based on height
        const heightFactor = drop.y / height
        drop.x += Math.sin(frameCount * 0.008 + i * 0.1) * (0.2 + heightFactor * 0.3)

        // Natural respawn with variation
        if (drop.y > height + drop.length + 50) {
          drop.y = -drop.length - Math.random() * 200
          drop.x = Math.random() * (width + 300) - 150
          drop.speed = Math.random() * 18 + 20
          drop.opacity = Math.random() * 0.12 + 0.08
          drop.length = Math.random() * 18 + 12
          drop.angle = Math.random() * 0.15 - 0.075
          drop.naturalVariation = Math.random() * 0.02 + 0.01
        }

        // Reset if too far horizontally
        if (drop.x < -200 || drop.x > width + 200) {
          drop.x = Math.random() * (width + 300) - 150
          drop.y = Math.random() * height * 0.3
        }
      }

      // Add occasional rain intensity bursts for realism
      if (Math.random() < 0.001) {
        for (let i = 0; i < 3; i++) {
          if (raindrops.length < 200) {
            const burstDrop = {
              x: Math.random() * width,
              y: -30,
              length: 25 + Math.random() * 15,
              opacity: 0.2 + Math.random() * 0.15,
              speed: 30 + Math.random() * 15,
              angle: Math.random() * 0.2 - 0.1,
              thickness: 1.2 + Math.random() * 0.6,
              wind: 1.2,
              naturalVariation: Math.random() * 0.03 + 0.01,
            }
            raindrops.push(burstDrop)
          }
        }
      }

      // Performance management - remove excess raindrops
      if (raindrops.length > 200) {
        raindrops.splice(180, raindrops.length - 180)
      }

      requestAnimationFrame(animate)
    }

    requestAnimationFrame(animate)

    return () => {
      window.removeEventListener("resize", resizeCanvas)
    }
  }, [])

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-4" />
}
