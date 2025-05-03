"use client"

import { useEffect, useRef } from "react"

interface MovingCloudsProps {
  timeOfDay: "day" | "night"
  speed?: number
  transitionProgress?: number
}

export function MovingClouds({ timeOfDay, speed = 1, transitionProgress = 0 }: MovingCloudsProps) {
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

    // Cloud properties
    const clouds: {
      x: number
      y: number
      width: number
      height: number
      speed: number
      segments: { x: number; y: number; radius: number }[]
    }[] = []

    // Create realistic clouds - positioned at the top of the sky
    const createClouds = () => {
      clouds.length = 0 // Clear existing clouds

      // Create 5-8 clouds with varied sizes
      const cloudCount = 5 + Math.floor(Math.random() * 4)

      for (let i = 0; i < cloudCount; i++) {
        // Base cloud position and dimensions
        const cloudWidth = 100 + Math.random() * 200
        const cloudHeight = 40 + Math.random() * 60

        // Position clouds in the upper part of the sky (top 25% of the screen)
        // This ensures they're properly in the sky area
        const cloud = {
          x: Math.random() * canvas.width,
          y: 20 + Math.random() * (canvas.height * 0.15), // Keep clouds in top 15% of screen
          width: cloudWidth,
          height: cloudHeight,
          speed: (0.2 + Math.random() * 0.3) * speed * 0.5,
          segments: [] as { x: number; y: number; radius: number }[],
        }

        // Create cloud segments (the "puffs" that make up a cloud)
        // Main central segment
        cloud.segments.push({
          x: 0,
          y: 0,
          radius: cloudHeight * 0.8,
        })

        // Create additional segments to form a cloud shape
        const segmentCount = 8 + Math.floor(Math.random() * 6)
        for (let j = 0; j < segmentCount; j++) {
          // Position segments along the width of the cloud with some randomness
          const segmentX = (j / segmentCount - 0.5) * cloudWidth * 1.2 + (Math.random() * 20 - 10)
          const segmentY = (Math.random() * 2 - 1) * (cloudHeight * 0.3)
          const segmentRadius = cloudHeight * 0.5 * (0.7 + Math.random() * 0.6)

          cloud.segments.push({
            x: segmentX,
            y: segmentY,
            radius: segmentRadius,
          })
        }

        clouds.push(cloud)
      }
    }

    createClouds()

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw and update clouds
      for (const cloud of clouds) {
        // Draw each cloud segment
        ctx.fillStyle = "#FFFFFF" // Pure white clouds

        // Draw each segment of the cloud
        for (const segment of cloud.segments) {
          const segX = cloud.x + segment.x
          const segY = cloud.y + segment.y

          ctx.beginPath()
          ctx.arc(segX, segY, segment.radius, 0, Math.PI * 2)
          ctx.fill()
        }

        // Move cloud
        cloud.x += cloud.speed

        // Reset if off screen
        if (cloud.x - cloud.width > canvas.width) {
          cloud.x = -cloud.width
          cloud.y = 20 + Math.random() * (canvas.height * 0.15) // Keep consistent with initial positioning
        }
      }

      requestAnimationFrame(animate)
    }

    const animationId = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener("resize", resizeCanvas)
      cancelAnimationFrame(animationId)
    }
  }, [timeOfDay, speed])

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-1" />
}
