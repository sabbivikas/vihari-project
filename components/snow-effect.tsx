"use client"

import { useEffect, useRef } from "react"

export function SnowEffect() {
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

    // Snowflake properties
    const snowflakes: {
      x: number
      y: number
      size: number
      opacity: number
      speed: number
      wind: number
    }[] = []

    // Create snowflakes
    const createSnowflakes = () => {
      const density = Math.floor(canvas.width / 15) // Adjust for more/less snowflakes

      for (let i = 0; i < density; i++) {
        snowflakes.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 3 + 1,
          opacity: Math.random() * 0.5 + 0.1,
          speed: Math.random() * 1 + 0.5,
          wind: Math.random() * 0.5 - 0.25,
        })
      }
    }

    createSnowflakes()

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw and update snowflakes
      for (let i = 0; i < snowflakes.length; i++) {
        const flake = snowflakes[i]

        ctx.beginPath()
        ctx.arc(flake.x, flake.y, flake.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`
        ctx.fill()

        // Move the snowflake
        flake.y += flake.speed
        flake.x += flake.wind

        // Add some wobble
        flake.wind += Math.random() * 0.1 - 0.05

        // Limit wind strength
        if (flake.wind > 0.5) flake.wind = 0.5
        if (flake.wind < -0.5) flake.wind = -0.5

        // Reset if off screen
        if (flake.y > canvas.height) {
          flake.y = -10
          flake.x = Math.random() * canvas.width
        }

        if (flake.x > canvas.width) {
          flake.x = 0
        } else if (flake.x < 0) {
          flake.x = canvas.width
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
