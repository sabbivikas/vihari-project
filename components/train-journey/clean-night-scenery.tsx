"use client"

import { useEffect, useRef } from "react"

export function CleanNightScenery() {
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

    // Stars
    const stars: { x: number; y: number; size: number; twinkle: number }[] = []
    for (let i = 0; i < 200; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height * 0.6, // Only in upper part of sky
        size: Math.random() * 2 + 0.5,
        twinkle: Math.random() * Math.PI * 2,
      })
    }

    // Simple distant mountains silhouette
    const mountainHeights: number[] = []
    for (let x = 0; x <= canvas.width + 100; x += 20) {
      const height = canvas.height * 0.3 + Math.sin(x * 0.01) * canvas.height * 0.1
      mountainHeights.push(height)
    }

    let animationOffset = 0

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Night sky gradient
      const skyGradient = ctx.createLinearGradient(0, 0, 0, canvas.height * 0.7)
      skyGradient.addColorStop(0, "#0a0a1a")
      skyGradient.addColorStop(1, "#1a1a2e")
      ctx.fillStyle = skyGradient
      ctx.fillRect(0, 0, canvas.width, canvas.height * 0.7)

      // Stars with twinkling
      stars.forEach((star) => {
        star.twinkle += 0.02
        const opacity = 0.5 + Math.sin(star.twinkle) * 0.5
        ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`
        ctx.beginPath()
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2)
        ctx.fill()
      })

      // Simple mountain silhouette
      ctx.fillStyle = "#0f0f1f"
      ctx.beginPath()
      ctx.moveTo(0, canvas.height)
      mountainHeights.forEach((height, i) => {
        const x = i * 20 - ((animationOffset * 0.1) % 20)
        ctx.lineTo(x, canvas.height - height)
      })
      ctx.lineTo(canvas.width, canvas.height)
      ctx.closePath()
      ctx.fill()

      // Ground
      ctx.fillStyle = "#0a0a0a"
      ctx.fillRect(0, canvas.height * 0.8, canvas.width, canvas.height * 0.2)

      // Simple train tracks
      const trackY = canvas.height * 0.85

      // Rails
      ctx.fillStyle = "#333"
      ctx.fillRect(0, trackY, canvas.width, 3)
      ctx.fillRect(0, trackY + 8, canvas.width, 3)

      // Railroad ties
      ctx.fillStyle = "#2a2a2a"
      const tieSpacing = 30
      for (let x = (animationOffset * 2) % tieSpacing; x < canvas.width; x += tieSpacing) {
        ctx.fillRect(x - 10, trackY - 5, 20, 15)
      }

      animationOffset += 1
      requestAnimationFrame(animate)
    }

    const animationId = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener("resize", resizeCanvas)
      cancelAnimationFrame(animationId)
    }
  }, [])

  return <canvas ref={canvasRef} className="absolute inset-0 z-0" />
}
