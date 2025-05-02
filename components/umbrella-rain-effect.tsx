"use client"

import { useEffect, useRef } from "react"

interface UmbrellaRainEffectProps {
  timeOfDay: "day" | "night"
}

export function UmbrellaRainEffect({ timeOfDay }: UmbrellaRainEffectProps) {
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

    // Since we no longer have an umbrella in the scene, we'll create a rain effect
    // that bounces off the bus stop roofs instead

    // Bus stop positions (must match the positions in StaticCityscape)
    const busStops = [
      { x: canvas.width * 0.15, y: canvas.height * 0.7 - 60 - 10 }, // First bus stop
      { x: canvas.width * 0.65, y: canvas.height * 0.7 - 60 - 10 }, // Second bus stop
    ]

    const roofWidth = 70 // Width of bus stop roof
    const roofHeight = 10 // Height of bus stop roof

    // Raindrop properties
    const raindrops: {
      x: number
      y: number
      size: number
      opacity: number
      speedX: number
      speedY: number
      life: number
      maxLife: number
    }[] = []

    // Create initial raindrops
    const createRaindrops = () => {
      // Clear existing raindrops
      raindrops.length = 0

      // Create new raindrops for each bus stop
      const count = 15 // Number of raindrops per bus stop

      busStops.forEach((busStop) => {
        for (let i = 0; i < count; i++) {
          addRaindrop(busStop.x, busStop.y, roofWidth, true)
        }
      })
    }

    // Add a new raindrop
    const addRaindrop = (busStopX: number, busStopY: number, roofWidth: number, initial = false) => {
      // Random position along the bus stop roof
      const x = busStopX - roofWidth / 2 + Math.random() * roofWidth
      const y = initial
        ? busStopY + Math.random() * 50 // Scatter initial drops
        : busStopY // At the roof edge

      // Calculate velocity (bouncing off roof)
      const bounceAngle = Math.PI * (0.7 + Math.random() * 0.6) // Between 0.7π and 1.3π (downward)
      const bounceForce = 1 + Math.random() * 2 // Random bounce force

      raindrops.push({
        x,
        y,
        size: 1 + Math.random() * 2,
        opacity: 0.6 + Math.random() * 0.4,
        speedX: Math.cos(bounceAngle) * bounceForce,
        speedY: Math.abs(Math.sin(bounceAngle) * bounceForce) + 1, // Always bounce downward
        life: 0,
        maxLife: 30 + Math.random() * 30, // How long the raindrop lives
      })
    }

    createRaindrops()

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw and update raindrops
      for (let i = raindrops.length - 1; i >= 0; i--) {
        const drop = raindrops[i]

        // Update position
        drop.x += drop.speedX
        drop.y += drop.speedY
        drop.life++

        // Fade out as life increases
        const lifeRatio = drop.life / drop.maxLife
        const fadeOpacity = drop.opacity * (1 - lifeRatio)

        // Draw raindrop (elongated based on speed)
        const length = Math.min(drop.size + drop.speedY * 1.5, 8)

        ctx.beginPath()
        ctx.moveTo(drop.x, drop.y)
        ctx.lineTo(drop.x, drop.y + length)
        ctx.strokeStyle = `rgba(200, 220, 255, ${fadeOpacity})`
        ctx.lineWidth = drop.size
        ctx.lineCap = "round"
        ctx.stroke()

        // Add a small splash when the drop is near the end of its life
        if (lifeRatio > 0.7 && lifeRatio < 0.8) {
          ctx.beginPath()
          ctx.arc(drop.x, drop.y + length, drop.size * (lifeRatio - 0.6) * 10, 0, Math.PI * 2)
          ctx.strokeStyle = `rgba(200, 220, 255, ${fadeOpacity * 0.5})`
          ctx.lineWidth = 0.5
          ctx.stroke()
        }

        // Remove if past its lifetime
        if (drop.life >= drop.maxLife) {
          raindrops.splice(i, 1)

          // Add a new one to replace it at a random bus stop
          const busStop = busStops[Math.floor(Math.random() * busStops.length)]
          addRaindrop(busStop.x, busStop.y, roofWidth)
        }
      }

      requestAnimationFrame(animate)
    }

    const animationId = requestAnimationFrame(animate)

    // Add new raindrops periodically
    const raindropInterval = setInterval(() => {
      if (raindrops.length < 40) {
        const busStop = busStops[Math.floor(Math.random() * busStops.length)]
        addRaindrop(busStop.x, busStop.y, roofWidth)
      }
    }, 100)

    return () => {
      window.removeEventListener("resize", resizeCanvas)
      cancelAnimationFrame(animationId)
      clearInterval(raindropInterval)
    }
  }, [timeOfDay])

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-3" />
}
