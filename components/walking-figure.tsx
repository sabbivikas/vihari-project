"use client"

import { useEffect, useRef } from "react"

interface WalkingFigureProps {
  timeOfDay: "day" | "night"
}

export function WalkingFigure({ timeOfDay }: WalkingFigureProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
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

    // Stick figure properties
    const figure = {
      x: -50, // Start off-screen
      y: canvas.height * 0.7 - 40, // Position on the ground
      height: 40,
      width: 20,
      speed: 1,
      legAngle: 0,
      armAngle: 0,
      color: timeOfDay === "day" ? "rgba(0, 0, 0, 0.7)" : "rgba(255, 255, 255, 0.7)",
    }

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Update position
      figure.x += figure.speed

      // Reset position when off-screen
      if (figure.x > canvas.width + 50) {
        figure.x = -50
      }

      // Update animation angles
      figure.legAngle += 0.05
      figure.armAngle += 0.05

      // Draw stick figure
      drawStickFigure(ctx, figure)

      requestAnimationFrame(animate)
    }

    // Function to draw the stick figure
    const drawStickFigure = (
      ctx: CanvasRenderingContext2D,
      figure: {
        x: number
        y: number
        height: number
        width: number
        legAngle: number
        armAngle: number
        color: string
      },
    ) => {
      const { x, y, height, width, legAngle, armAngle, color } = figure

      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.lineCap = "round"

      // Head
      const headRadius = width / 3
      ctx.beginPath()
      ctx.arc(x, y - height + headRadius, headRadius, 0, Math.PI * 2)
      ctx.stroke()

      // Body
      ctx.beginPath()
      ctx.moveTo(x, y - height + headRadius * 2)
      ctx.lineTo(x, y - height / 2)
      ctx.stroke()

      // Arms
      const armLength = width * 0.8

      // Left arm
      ctx.beginPath()
      ctx.moveTo(x, y - height + headRadius * 2 + 5)
      ctx.lineTo(x - armLength * Math.cos(armAngle), y - height + headRadius * 2 + 5 - armLength * Math.sin(armAngle))
      ctx.stroke()

      // Right arm
      ctx.beginPath()
      ctx.moveTo(x, y - height + headRadius * 2 + 5)
      ctx.lineTo(x + armLength * Math.cos(armAngle), y - height + headRadius * 2 + 5 - armLength * Math.sin(armAngle))
      ctx.stroke()

      // Legs
      const legLength = height / 2

      // Left leg
      ctx.beginPath()
      ctx.moveTo(x, y - height / 2)
      ctx.lineTo(x - (width / 2) * Math.cos(legAngle), y - legLength / 2 + legLength * Math.sin(legAngle))
      ctx.stroke()

      // Right leg
      ctx.beginPath()
      ctx.moveTo(x, y - height / 2)
      ctx.lineTo(x + (width / 2) * Math.cos(legAngle), y - legLength / 2 + legLength * Math.sin(legAngle))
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
