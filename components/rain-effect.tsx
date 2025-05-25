"use client"

import { useEffect, useRef } from "react"

export function RainEffect() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationIdRef = useRef<number | null>(null)
  const raindropsRef = useRef<any[]>([])
  const isInitializedRef = useRef(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d", { alpha: true })
    if (!ctx) return

    // Cleanup any existing animation
    if (animationIdRef.current) {
      cancelAnimationFrame(animationIdRef.current)
      animationIdRef.current = null
    }

    // Reset state
    raindropsRef.current = []
    isInitializedRef.current = false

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

    // Create raindrops - fewer for better performance
    const createRaindrops = () => {
      raindropsRef.current = [] // Clear existing raindrops

      // Adjust density based on screen size for better performance
      const density = Math.min(Math.floor(canvas.width / 10), 300)

      for (let i = 0; i < density; i++) {
        raindropsRef.current.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          length: Math.random() * 15 + 5, // Shorter rain streaks
          opacity: Math.random() * 0.2 + 0.1, // Subtle opacity
          speed: Math.random() * 15 + 10, // Keep speed for realism
        })
      }
    }

    // Initialize only once
    if (!isInitializedRef.current) {
      isInitializedRef.current = true
      createRaindrops()
    }

    // Animation loop with performance optimizations
    let lastTime = 0
    const animate = (timestamp: number) => {
      // Limit frame rate for smoother appearance
      const elapsed = timestamp - lastTime
      if (elapsed < 16) {
        // Cap at ~60fps
        if (canvasRef.current) {
          animationIdRef.current = requestAnimationFrame(animate)
        }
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
      for (let i = 0; i < raindropsRef.current.length; i++) {
        const drop = raindropsRef.current[i]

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

      // Continue animation only if component is still mounted
      if (canvasRef.current) {
        animationIdRef.current = requestAnimationFrame(animate)
      }
    }

    animationIdRef.current = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener("resize", resizeCanvas)
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current)
        animationIdRef.current = null
      }
      raindropsRef.current = []
      isInitializedRef.current = false
    }
  }, [])

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-4" />
}
