"use client"

import { useEffect, useRef } from "react"

export function NaturalRain() {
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

    // Enhanced rain drops with varying properties
    const raindrops: {
      x: number
      y: number
      speed: number
      length: number
      opacity: number
      thickness: number
    }[] = []

    // Create natural rain pattern
    const createRaindrops = () => {
      const density = Math.floor(canvas.width / 6)
      for (let i = 0; i < density; i++) {
        raindrops.push({
          x: Math.random() * (canvas.width + 200) - 100,
          y: Math.random() * canvas.height,
          speed: 6 + Math.random() * 8,
          length: 12 + Math.random() * 20,
          opacity: 0.3 + Math.random() * 0.4,
          thickness: 0.8 + Math.random() * 0.4,
        })
      }
    }

    createRaindrops()

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw enhanced rain with natural variation
      raindrops.forEach((drop) => {
        // Create gradient for each raindrop
        const gradient = ctx.createLinearGradient(drop.x, drop.y, drop.x - 3, drop.y + drop.length)
        gradient.addColorStop(0, `rgba(173, 216, 230, ${drop.opacity * 0.3})`)
        gradient.addColorStop(0.5, `rgba(173, 216, 230, ${drop.opacity})`)
        gradient.addColorStop(1, `rgba(173, 216, 230, ${drop.opacity * 0.1})`)

        ctx.strokeStyle = gradient
        ctx.lineWidth = drop.thickness
        ctx.lineCap = "round"

        ctx.beginPath()
        ctx.moveTo(drop.x, drop.y)
        ctx.lineTo(drop.x - 3, drop.y + drop.length)
        ctx.stroke()

        // Move raindrop with slight wind effect
        drop.y += drop.speed
        drop.x -= 1 + Math.sin(drop.y * 0.01) * 0.5

        // Reset if off screen
        if (drop.y > canvas.height + drop.length) {
          drop.y = -drop.length
          drop.x = Math.random() * (canvas.width + 200) - 100
          drop.speed = 6 + Math.random() * 8
          drop.opacity = 0.3 + Math.random() * 0.4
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
