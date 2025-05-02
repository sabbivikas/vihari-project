"use client"

import { useEffect, useRef } from "react"

interface WalkingHumanProps {
  timeOfDay: "day" | "night"
}

export function WalkingHuman({ timeOfDay }: WalkingHumanProps) {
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

    // Simple human figure properties
    const human = {
      worldX: 0,
      y: canvas.height * 0.7 - 5,
      height: 40,
      width: 10,
      speed: 0.6, // Slightly slower for smoother movement
      walkCycle: 0,
      color: timeOfDay === "day" ? "rgba(40, 40, 40, 0.9)" : "rgba(220, 220, 220, 0.9)",
    }

    // Camera properties
    const camera = {
      x: 0, // Camera position (offset)
      width: canvas.width,
      height: canvas.height,
    }

    // World properties
    const world = {
      width: canvas.width * 3, // Make the world wider than the screen
    }

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Update human position
      human.worldX += human.speed
      human.walkCycle += 0.03 // Slower cycle for smoother animation

      // Loop the human when it reaches the end of the world
      if (human.worldX > world.width) {
        human.worldX = 0
      }

      // Update camera to follow human
      camera.x = human.worldX - canvas.width / 2 + 20

      // Keep camera within world bounds
      if (camera.x < 0) camera.x = 0
      if (camera.x > world.width - canvas.width) camera.x = world.width - canvas.width

      // Calculate screen position
      const screenX = human.worldX - camera.x

      // Draw human figure
      drawHuman(ctx, screenX, human.y, human.height, human.width, human.walkCycle, human.color)

      requestAnimationFrame(animate)
    }

    // Function to draw a simple stick figure with natural movement
    const drawHuman = (
      ctx: CanvasRenderingContext2D,
      x: number,
      y: number,
      height: number,
      width: number,
      walkCycle: number,
      color: string,
    ) => {
      ctx.strokeStyle = color
      ctx.fillStyle = color
      ctx.lineWidth = 2
      ctx.lineCap = "round"
      ctx.lineJoin = "round"

      // Head (simple circle)
      const headRadius = width * 0.8
      ctx.beginPath()
      ctx.arc(x, y - height + headRadius, headRadius, 0, Math.PI * 2)
      ctx.fill()

      // Body (simple line with slight lean)
      const leanFactor = Math.sin(walkCycle * 0.5) * 1.5
      ctx.beginPath()
      ctx.moveTo(x, y - height + headRadius * 2)
      ctx.lineTo(x + leanFactor, y - height / 2.5)
      ctx.stroke()

      // Arms with improved swing
      const armLength = height / 3
      const shoulderHeight = y - height + headRadius * 2 + 3
      const armSwing = Math.sin(walkCycle) * 0.5

      // Left arm with slight bend
      ctx.beginPath()
      ctx.moveTo(x, shoulderHeight)
      const leftElbowX = x - width * 0.7 - armSwing * 8
      const leftElbowY = shoulderHeight + armLength * 0.5
      ctx.lineTo(leftElbowX, leftElbowY)
      ctx.lineTo(leftElbowX - width * 0.5 - armSwing * 8, leftElbowY + armLength * 0.5)
      ctx.stroke()

      // Right arm with slight bend
      ctx.beginPath()
      ctx.moveTo(x, shoulderHeight)
      const rightElbowX = x + width * 0.7 + armSwing * 8
      const rightElbowY = shoulderHeight + armLength * 0.5
      ctx.lineTo(rightElbowX, rightElbowY)
      ctx.lineTo(rightElbowX + width * 0.5 + armSwing * 8, rightElbowY + armLength * 0.5)
      ctx.stroke()

      // Legs with improved walking motion
      const hipHeight = y - height / 2.5
      const legLength = height / 2.5
      const legSwing = Math.sin(walkCycle)
      const legLift = Math.abs(Math.sin(walkCycle)) * 3

      // Left leg with knee bend
      ctx.beginPath()
      ctx.moveTo(x, hipHeight)
      const leftKneeX = x - width * 0.3 - legSwing * 5
      const leftKneeY = hipHeight + legLength * 0.5 - (legSwing > 0 ? legLift : 0)
      ctx.lineTo(leftKneeX, leftKneeY)
      ctx.lineTo(x - width * 0.2 - legSwing * 10, y)
      ctx.stroke()

      // Right leg with knee bend
      ctx.beginPath()
      ctx.moveTo(x, hipHeight)
      const rightKneeX = x + width * 0.3 + legSwing * 5
      const rightKneeY = hipHeight + legLength * 0.5 - (legSwing < 0 ? legLift : 0)
      ctx.lineTo(rightKneeX, rightKneeY)
      ctx.lineTo(x + width * 0.2 + legSwing * 10, y)
      ctx.stroke()
    }

    const animationId = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener("resize", resizeCanvas)
      cancelAnimationFrame(animationId)
    }
  }, [timeOfDay])

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-1" />
}
