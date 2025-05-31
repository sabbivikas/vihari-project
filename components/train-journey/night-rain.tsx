"use client"

import { useEffect, useRef } from "react"

export function NightRain() {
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

    // Rain drops
    const raindrops: { x: number; y: number; speed: number; length: number }[] = []

    // Create rain drops
    const createRaindrops = () => {
      const density = Math.floor(canvas.width / 8)
      for (let i = 0; i < density; i++) {
        raindrops.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          speed: 8 + Math.random() * 6,
          length: 8 + Math.random() * 12,
        })
      }
    }

    createRaindrops()

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw rain
      ctx.strokeStyle = "rgba(173, 216, 230, 0.6)"
      ctx.lineWidth = 1
      ctx.lineCap = "round"

      raindrops.forEach((drop) => {
        ctx.beginPath()
        ctx.moveTo(drop.x, drop.y)
        ctx.lineTo(drop.x - 2, drop.y + drop.length)
        ctx.stroke()

        // Move raindrop
        drop.y += drop.speed
        drop.x -= 0.5

        // Reset if off screen
        if (drop.y > canvas.height) {
          drop.y = -drop.length
          drop.x = Math.random() * canvas.width
        }
      })

      requestAnimationFrame(animate)
    }

    const animationId = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener("resize", resizeCanvas)
      cancelAnimationFrame(animationId)
    }
  }, [])

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-3" />
}
