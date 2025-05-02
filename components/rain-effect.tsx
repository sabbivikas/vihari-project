"use client"

import { useEffect, useRef } from "react"

export function RainEffect() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Set canvas to full screen
    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    resizeCanvas()
    window.addEventListener("resize", resizeCanvas)

    // Rain properties
    const raindrops: {
      x: number
      y: number
      length: number
      opacity: number
      speed: number
      wind: number
      width: number
    }[] = []

    // Create raindrops
    const createRaindrops = () => {
      raindrops.length = 0 // Clear existing raindrops

      const density = Math.floor(canvas.width / 5) // More raindrops for a denser effect

      for (let i = 0; i < density; i++) {
        raindrops.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          length: Math.random() * 20 + 10, // Longer rain streaks
          opacity: Math.random() * 0.2 + 0.1, // Subtle opacity
          speed: Math.random() * 15 + 10, // Faster rain
          wind: Math.random() * 2 - 1, // Slight wind effect
          width: Math.random() * 1.5 + 0.5, // Varied width
        })
      }
    }

    createRaindrops()

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw and update raindrops
      for (let i = 0; i < raindrops.length; i++) {
        const drop = raindrops[i]

        // Draw raindrop as a line
        ctx.beginPath()
        ctx.moveTo(drop.x, drop.y)
        ctx.lineTo(drop.x + drop.wind, drop.y + drop.length)
        ctx.strokeStyle = `rgba(180, 200, 240, ${drop.opacity})`
        ctx.lineWidth = drop.width
        ctx.lineCap = "round"
        ctx.stroke()

        // Move the raindrop
        drop.y += drop.speed
        drop.x += drop.wind * 0.5

        // Reset if off screen
        if (drop.y > canvas.height) {
          drop.y = -drop.length
          drop.x = Math.random() * canvas.width
          // Occasionally change the wind direction
          if (Math.random() > 0.9) {
            drop.wind = Math.random() * 2 - 1
          }
        }
      }

      requestAnimationFrame(animate)
    }

    const animationId = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener("resize", resizeCanvas)
      cancelAnimationFrame(animationId)
    }
  }, [])

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-2" />
}
