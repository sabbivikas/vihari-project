"use client"

import { useEffect, useRef } from "react"

export function Fireflies() {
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

    // Firefly properties
    const fireflies: {
      x: number
      y: number
      size: number
      opacity: number
      speed: number
      angle: number
      angleChange: number
      pulseSpeed: number
      pulsePhase: number
    }[] = []

    // Create fireflies - fewer and more subtle
    const createFireflies = () => {
      // Reduce the number of fireflies for a more subtle effect
      const count = Math.min(Math.floor((canvas.width * canvas.height) / 30000), 40)

      for (let i = 0; i < count; i++) {
        fireflies.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 1.5 + 1, // Smaller size
          opacity: Math.random() * 0.3 + 0.1, // Lower opacity
          speed: Math.random() * 0.3 + 0.1, // Much slower movement
          angle: Math.random() * Math.PI * 2,
          angleChange: (Math.random() * 0.03 - 0.015) * 0.5, // More subtle direction changes
          pulseSpeed: Math.random() * 0.02 + 0.005, // Slower pulsing
          pulsePhase: Math.random() * Math.PI * 2,
        })
      }
    }

    createFireflies()

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw and update fireflies
      for (const fly of fireflies) {
        // Update position - slower movement
        fly.angle += fly.angleChange
        fly.x += Math.cos(fly.angle) * fly.speed
        fly.y += Math.sin(fly.angle) * fly.speed

        // Pulse effect - more subtle
        fly.pulsePhase += fly.pulseSpeed
        const pulseFactor = 0.6 + 0.4 * Math.sin(fly.pulsePhase)
        const currentOpacity = fly.opacity * pulseFactor
        const currentSize = fly.size * (0.9 + 0.2 * pulseFactor)

        // Draw firefly with softer glow
        const gradient = ctx.createRadialGradient(fly.x, fly.y, 0, fly.x, fly.y, currentSize * 4)
        gradient.addColorStop(0, `rgba(255, 240, 180, ${currentOpacity})`)
        gradient.addColorStop(0.5, `rgba(255, 240, 180, ${currentOpacity * 0.3})`)
        gradient.addColorStop(1, "rgba(255, 240, 180, 0)")

        ctx.beginPath()
        ctx.fillStyle = gradient
        ctx.arc(fly.x, fly.y, currentSize * 4, 0, Math.PI * 2)
        ctx.fill()

        // Draw firefly core
        ctx.beginPath()
        ctx.fillStyle = `rgba(255, 255, 220, ${currentOpacity * 1.2})`
        ctx.arc(fly.x, fly.y, currentSize, 0, Math.PI * 2)
        ctx.fill()

        // Reset if off screen with some padding
        const padding = 50
        if (fly.x < -padding || fly.x > canvas.width + padding || fly.y < -padding || fly.y > canvas.height + padding) {
          // Reset to a random edge of the screen
          const edge = Math.floor(Math.random() * 4)
          switch (edge) {
            case 0: // top
              fly.x = Math.random() * canvas.width
              fly.y = -padding
              fly.angle = Math.random() * Math.PI - Math.PI / 2 // Downward
              break
            case 1: // right
              fly.x = canvas.width + padding
              fly.y = Math.random() * canvas.height
              fly.angle = Math.random() * Math.PI + Math.PI // Leftward
              break
            case 2: // bottom
              fly.x = Math.random() * canvas.width
              fly.y = canvas.height + padding
              fly.angle = Math.random() * Math.PI + Math.PI / 2 // Upward
              break
            case 3: // left
              fly.x = -padding
              fly.y = Math.random() * canvas.height
              fly.angle = Math.random() * Math.PI // Rightward
              break
          }

          // Reset with new random properties
          fly.speed = Math.random() * 0.3 + 0.1
          fly.size = Math.random() * 1.5 + 1
          fly.opacity = Math.random() * 0.3 + 0.1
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

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-0" />
}
