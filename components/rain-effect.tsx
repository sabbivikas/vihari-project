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

    // Rain drop properties
    const raindrops: {
      x: number
      y: number
      length: number
      opacity: number
      speed: number
    }[] = []

    // Create raindrops
    const createRaindrops = () => {
      const density = Math.floor(canvas.width / 15) // Adjust for more/less raindrops

      for (let i = 0; i < density; i++) {
        raindrops.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          length: Math.random() * 20 + 10,
          opacity: Math.random() * 0.3 + 0.1,
          speed: Math.random() * 15 + 5,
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

        ctx.beginPath()
        ctx.moveTo(drop.x, drop.y)
        ctx.lineTo(drop.x, drop.y + drop.length)
        ctx.strokeStyle = `rgba(200, 220, 255, ${drop.opacity})`
        ctx.lineWidth = 1
        ctx.stroke()

        // Move the raindrop
        drop.y += drop.speed

        // Reset if off screen
        if (drop.y > canvas.height) {
          drop.y = -drop.length
          drop.x = Math.random() * canvas.width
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
