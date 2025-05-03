"use client"

import { useEffect, useRef } from "react"

export function RainEffect() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d", { alpha: true })
    if (!ctx) return

    // Set canvas to full screen
    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      canvas.style.width = `${window.innerWidth}px`
      canvas.style.height = `${window.innerHeight}px`
      ctx.scale(dpr, dpr)
    }

    resizeCanvas()
    window.addEventListener("resize", resizeCanvas)

    // Rain properties - reduce the number for better performance
    const raindrops: {
      x: number
      y: number
      length: number
      opacity: number
      speed: number
    }[] = []

    // Create raindrops - fewer for better performance
    const createRaindrops = () => {
      raindrops.length = 0 // Clear existing raindrops

      // Adjust density based on screen size for better performance
      const density = Math.min(Math.floor(canvas.width / 10), 300)

      for (let i = 0; i < density; i++) {
        raindrops.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          length: Math.random() * 15 + 5, // Shorter rain streaks
          opacity: Math.random() * 0.2 + 0.1, // Subtle opacity
          speed: Math.random() * 15 + 10, // Keep speed for realism
        })
      }
    }

    createRaindrops()

    // Pre-render a single raindrop to a pattern for better performance
    const dropCanvas = document.createElement("canvas")
    const dropCtx = dropCanvas.getContext("2d")
    if (!dropCtx) return

    dropCanvas.width = 20
    dropCanvas.height = 30

    dropCtx.strokeStyle = "rgba(180, 200, 240, 0.5)"
    dropCtx.lineWidth = 1.5
    dropCtx.lineCap = "round"
    dropCtx.beginPath()
    dropCtx.moveTo(10, 0)
    dropCtx.lineTo(10, 20)
    dropCtx.stroke()

    // Animation loop with performance optimizations
    let lastTime = 0
    const animate = (timestamp: number) => {
      // Limit frame rate for smoother appearance
      const elapsed = timestamp - lastTime
      if (elapsed < 16) {
        // Cap at ~60fps
        requestAnimationFrame(animate)
        return
      }
      lastTime = timestamp

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Batch similar raindrops for better performance
      ctx.strokeStyle = "rgba(180, 200, 240, 0.2)"
      ctx.lineWidth = 1.5
      ctx.lineCap = "round"
      ctx.beginPath()

      // Draw and update raindrops
      for (let i = 0; i < raindrops.length; i++) {
        const drop = raindrops[i]

        // Draw raindrop as a line
        ctx.moveTo(drop.x, drop.y)
        ctx.lineTo(drop.x, drop.y + drop.length)

        // Move the raindrop
        drop.y += drop.speed * (elapsed / 16)

        // Reset if off screen
        if (drop.y > canvas.height) {
          drop.y = -drop.length
          drop.x = Math.random() * canvas.width
        }
      }

      // Draw all raindrops at once
      ctx.stroke()

      requestAnimationFrame(animate)
    }

    const animationId = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener("resize", resizeCanvas)
      cancelAnimationFrame(animationId)
    }
  }, [])

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-4" />
}
