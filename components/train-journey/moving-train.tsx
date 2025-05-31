"use client"

import { useEffect, useRef } from "react"

interface MovingTrainProps {
  timeOfDay: "day" | "night"
}

export function MovingTrain({ timeOfDay }: MovingTrainProps) {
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

    // Train properties
    const train = {
      x: canvas.width * 0.1, // Fixed position on screen
      y: canvas.height * 0.75,
      width: 200,
      height: 60,
      windowSpacing: 25,
      wheelOffset: 0,
    }

    // Colors based on time of day
    const colors = {
      day: {
        trainBody: "#4682B4",
        trainRoof: "#2F4F4F",
        windows: "#87CEEB",
        wheels: "#2F2F2F",
        steam: "rgba(255, 255, 255, 0.7)",
      },
      night: {
        trainBody: "#2F4F4F",
        trainRoof: "#1C1C1C",
        windows: "#FFD700",
        wheels: "#1C1C1C",
        steam: "rgba(200, 200, 200, 0.5)",
      },
    }

    const currentColors = colors[timeOfDay]

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Update wheel rotation
      train.wheelOffset += 2

      // Draw train steam/smoke
      for (let i = 0; i < 5; i++) {
        const steamX = train.x + 20 + i * 15
        const steamY = train.y - 20 - i * 10
        const steamSize = 10 + i * 5
        const steamOpacity = 0.7 - i * 0.1

        ctx.fillStyle = currentColors.steam.replace(/[\d.]+\)$/, `${steamOpacity})`)
        ctx.beginPath()
        ctx.arc(steamX + Math.sin(Date.now() * 0.01 + i) * 5, steamY, steamSize, 0, Math.PI * 2)
        ctx.fill()
      }

      // Draw train body
      ctx.fillStyle = currentColors.trainBody
      ctx.fillRect(train.x, train.y, train.width, train.height)

      // Draw train roof
      ctx.fillStyle = currentColors.trainRoof
      ctx.fillRect(train.x - 5, train.y - 10, train.width + 10, 15)

      // Draw windows
      ctx.fillStyle = currentColors.windows
      const windowCount = Math.floor(train.width / train.windowSpacing) - 1
      for (let i = 1; i <= windowCount; i++) {
        const windowX = train.x + i * train.windowSpacing
        const windowY = train.y + 10
        const windowWidth = 15
        const windowHeight = 25

        ctx.fillRect(windowX, windowY, windowWidth, windowHeight)

        // Add window glow for night
        if (timeOfDay === "night") {
          const glow = ctx.createRadialGradient(
            windowX + windowWidth / 2,
            windowY + windowHeight / 2,
            0,
            windowX + windowWidth / 2,
            windowY + windowHeight / 2,
            20,
          )
          glow.addColorStop(0, "rgba(255, 215, 0, 0.3)")
          glow.addColorStop(1, "rgba(255, 215, 0, 0)")

          ctx.fillStyle = glow
          ctx.beginPath()
          ctx.arc(windowX + windowWidth / 2, windowY + windowHeight / 2, 20, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // Draw train wheels
      ctx.fillStyle = currentColors.wheels
      const wheelPositions = [train.x + 30, train.x + train.width - 50]
      wheelPositions.forEach((wheelX) => {
        // Wheel
        ctx.beginPath()
        ctx.arc(wheelX, train.y + train.height + 10, 15, 0, Math.PI * 2)
        ctx.fill()

        // Wheel spokes (rotating)
        ctx.strokeStyle = "#666"
        ctx.lineWidth = 2
        for (let spoke = 0; spoke < 6; spoke++) {
          const angle = (spoke * Math.PI * 2) / 6 + train.wheelOffset * 0.1
          ctx.beginPath()
          ctx.moveTo(wheelX, train.y + train.height + 10)
          ctx.lineTo(wheelX + Math.cos(angle) * 10, train.y + train.height + 10 + Math.sin(angle) * 10)
          ctx.stroke()
        }
      })

      // Draw train front (locomotive)
      ctx.fillStyle = currentColors.trainRoof
      ctx.beginPath()
      ctx.moveTo(train.x, train.y + train.height / 2)
      ctx.lineTo(train.x - 20, train.y + train.height / 2 + 15)
      ctx.lineTo(train.x - 20, train.y + train.height)
      ctx.lineTo(train.x, train.y + train.height)
      ctx.closePath()
      ctx.fill()

      // Draw headlight
      if (timeOfDay === "night") {
        const headlightGradient = ctx.createRadialGradient(
          train.x - 15,
          train.y + 20,
          0,
          train.x - 15,
          train.y + 20,
          100,
        )
        headlightGradient.addColorStop(0, "rgba(255, 255, 200, 0.8)")
        headlightGradient.addColorStop(1, "rgba(255, 255, 200, 0)")

        ctx.fillStyle = headlightGradient
        ctx.beginPath()
        ctx.arc(train.x - 15, train.y + 20, 100, -Math.PI / 4, Math.PI / 4)
        ctx.fill()

        // Headlight source
        ctx.fillStyle = "#FFFF00"
        ctx.beginPath()
        ctx.arc(train.x - 15, train.y + 20, 5, 0, Math.PI * 2)
        ctx.fill()
      }

      requestAnimationFrame(animate)
    }

    const animationId = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener("resize", resizeCanvas)
      cancelAnimationFrame(animationId)
    }
  }, [timeOfDay])

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-2" />
}
