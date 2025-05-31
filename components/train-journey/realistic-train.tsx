"use client"

import { useEffect, useRef } from "react"

export function RealisticTrain() {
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
      x: canvas.width * 0.15,
      y: canvas.height * 0.78,
      speed: 1.2,
      wheelRotation: 0,
      sway: 0,
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Update train movement
      train.wheelRotation += train.speed * 0.15
      train.sway = Math.sin(Date.now() * 0.008) * 0.8

      const trainX = train.x + train.sway
      const trainY = train.y

      // Draw realistic train
      drawRealisticTrain(ctx, trainX, trainY, train.wheelRotation)

      requestAnimationFrame(animate)
    }

    const drawRealisticTrain = (ctx: CanvasRenderingContext2D, x: number, y: number, wheelRotation: number) => {
      // Train dimensions
      const trainLength = 180
      const trainHeight = 45
      const cabHeight = 55

      // Main train body (locomotive)
      ctx.fillStyle = "#2c3e50"
      ctx.fillRect(x, y - trainHeight, trainLength, trainHeight)

      // Locomotive cab
      ctx.fillStyle = "#34495e"
      ctx.fillRect(x + trainLength - 60, y - cabHeight, 60, cabHeight)

      // Roof
      ctx.fillStyle = "#1a252f"
      ctx.fillRect(x - 2, y - trainHeight - 5, trainLength + 4, 8)
      ctx.fillRect(x + trainLength - 62, y - cabHeight - 5, 64, 8)

      // Front of locomotive
      ctx.fillStyle = "#2c3e50"
      ctx.beginPath()
      ctx.moveTo(x, y - trainHeight + 10)
      ctx.lineTo(x - 15, y - trainHeight + 20)
      ctx.lineTo(x - 15, y - 5)
      ctx.lineTo(x, y - 5)
      ctx.closePath()
      ctx.fill()

      // Smokestack
      ctx.fillStyle = "#1a252f"
      ctx.fillRect(x + 25, y - trainHeight - 20, 8, 18)

      // Headlight
      ctx.fillStyle = "#f1c40f"
      ctx.beginPath()
      ctx.arc(x - 8, y - trainHeight + 15, 6, 0, Math.PI * 2)
      ctx.fill()

      // Headlight beam
      const beamGradient = ctx.createRadialGradient(x - 8, y - trainHeight + 15, 0, x - 8, y - trainHeight + 15, 120)
      beamGradient.addColorStop(0, "rgba(241, 196, 15, 0.3)")
      beamGradient.addColorStop(1, "rgba(241, 196, 15, 0)")
      ctx.fillStyle = beamGradient
      ctx.beginPath()
      ctx.arc(x - 8, y - trainHeight + 15, 120, -Math.PI / 8, Math.PI / 8)
      ctx.fill()

      // Windows
      ctx.fillStyle = "#f39c12"
      // Cab windows
      ctx.fillRect(x + trainLength - 50, y - cabHeight + 8, 15, 20)
      ctx.fillRect(x + trainLength - 30, y - cabHeight + 8, 15, 20)

      // Side windows
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(x + 40 + i * 25, y - trainHeight + 8, 12, 18)
      }

      // Window glow
      ctx.shadowColor = "#f39c12"
      ctx.shadowBlur = 15
      ctx.fillStyle = "rgba(243, 156, 18, 0.3)"
      ctx.fillRect(x + trainLength - 50, y - cabHeight + 8, 15, 20)
      ctx.fillRect(x + trainLength - 30, y - cabHeight + 8, 15, 20)
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(x + 40 + i * 25, y - trainHeight + 8, 12, 18)
      }
      ctx.shadowBlur = 0

      // Wheels
      const wheelPositions = [x + 20, x + 50, x + trainLength - 50, x + trainLength - 20]
      wheelPositions.forEach((wheelX) => {
        drawWheel(ctx, wheelX, y + 8, wheelRotation)
      })

      // Steam from smokestack
      for (let i = 0; i < 6; i++) {
        const steamX = x + 29 + Math.sin(Date.now() * 0.01 + i) * 8
        const steamY = y - trainHeight - 25 - i * 8
        const steamSize = 4 + i * 2
        const steamOpacity = 0.4 - i * 0.05

        ctx.fillStyle = `rgba(200, 200, 200, ${steamOpacity})`
        ctx.beginPath()
        ctx.arc(steamX, steamY, steamSize, 0, Math.PI * 2)
        ctx.fill()
      }

      // Train details
      ctx.fillStyle = "#34495e"
      // Side panels
      ctx.fillRect(x + 10, y - trainHeight + 25, trainLength - 70, 3)
      // Door
      ctx.strokeStyle = "#1a252f"
      ctx.lineWidth = 2
      ctx.strokeRect(x + trainLength - 85, y - trainHeight + 5, 20, 35)
    }

    const drawWheel = (ctx: CanvasRenderingContext2D, x: number, y: number, rotation: number) => {
      // Wheel shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.3)"
      ctx.beginPath()
      ctx.arc(x + 1, y + 1, 12, 0, Math.PI * 2)
      ctx.fill()

      // Main wheel
      ctx.fillStyle = "#2c3e50"
      ctx.beginPath()
      ctx.arc(x, y, 12, 0, Math.PI * 2)
      ctx.fill()

      // Wheel rim
      ctx.strokeStyle = "#34495e"
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(x, y, 12, 0, Math.PI * 2)
      ctx.stroke()

      // Spokes
      ctx.strokeStyle = "#34495e"
      ctx.lineWidth = 2
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI * 2) / 6 + rotation
        ctx.beginPath()
        ctx.moveTo(x + Math.cos(angle) * 3, y + Math.sin(angle) * 3)
        ctx.lineTo(x + Math.cos(angle) * 10, y + Math.sin(angle) * 10)
        ctx.stroke()
      }

      // Hub
      ctx.fillStyle = "#1a252f"
      ctx.beginPath()
      ctx.arc(x, y, 4, 0, Math.PI * 2)
      ctx.fill()
    }

    const animationId = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener("resize", resizeCanvas)
      cancelAnimationFrame(animationId)
    }
  }, [])

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-2" />
}
