"use client"

import { useEffect, useRef } from "react"

interface NaturalSceneryProps {
  timeOfDay: "day" | "night"
  transitionProgress?: number
}

export function NaturalScenery({ timeOfDay, transitionProgress = 0 }: NaturalSceneryProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Colors for day and night
    const colors = {
      day: {
        sky: "#87CEEB", // Sky blue
        skyTop: "#4682B4", // Steel blue
        mountains: ["#8B7355", "#A0522D", "#CD853F", "#DEB887"], // Brown tones
        trees: "#228B22", // Forest green
        grass: "#32CD32", // Lime green
        trainTrack: "#696969", // Dim gray
        sun: "#FFD700", // Gold
        clouds: "#FFFFFF", // White
      },
      night: {
        sky: "#191970", // Midnight blue
        skyTop: "#000080", // Navy
        mountains: ["#2F4F4F", "#36454F", "#414A4C", "#36454F"], // Dark grays
        trees: "#013220", // Dark green
        grass: "#006400", // Dark green
        trainTrack: "#2F2F2F", // Dark gray
        sun: "#F5F5DC", // Moon (beige)
        clouds: "#C0C0C0", // Silver
      },
    }

    const currentColors = colors[timeOfDay]

    // Set canvas to full screen
    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    resizeCanvas()
    window.addEventListener("resize", resizeCanvas)

    // Mountain layers (parallax effect)
    const mountainLayers = [
      { heights: [], speed: 0.1, color: currentColors.mountains[0], opacity: 0.9 },
      { heights: [], speed: 0.3, color: currentColors.mountains[1], opacity: 0.8 },
      { heights: [], speed: 0.5, color: currentColors.mountains[2], opacity: 0.7 },
      { heights: [], speed: 0.7, color: currentColors.mountains[3], opacity: 0.6 },
    ]

    // Generate mountain heights
    mountainLayers.forEach((layer, layerIndex) => {
      const baseHeight = canvas.height * (0.3 + layerIndex * 0.1)
      const variation = canvas.height * 0.15

      for (let x = 0; x <= canvas.width + 100; x += 20) {
        const height = baseHeight + Math.sin(x * 0.01 + layerIndex) * variation + Math.sin(x * 0.005) * variation * 0.5
        layer.heights.push(height)
      }
    })

    // Trees for foreground
    const trees: { x: number; height: number; width: number }[] = []
    for (let i = 0; i < canvas.width / 30; i++) {
      trees.push({
        x: i * 30 + Math.random() * 20,
        height: 40 + Math.random() * 60,
        width: 8 + Math.random() * 12,
      })
    }

    // Clouds
    const clouds: { x: number; y: number; width: number; height: number; speed: number }[] = []
    for (let i = 0; i < 8; i++) {
      clouds.push({
        x: Math.random() * canvas.width,
        y: 50 + Math.random() * 150,
        width: 80 + Math.random() * 120,
        height: 30 + Math.random() * 40,
        speed: 0.2 + Math.random() * 0.3,
      })
    }

    let animationOffset = 0

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw sky gradient
      const skyGradient = ctx.createLinearGradient(0, 0, 0, canvas.height * 0.7)
      skyGradient.addColorStop(0, currentColors.skyTop)
      skyGradient.addColorStop(1, currentColors.sky)
      ctx.fillStyle = skyGradient
      ctx.fillRect(0, 0, canvas.width, canvas.height * 0.7)

      // Draw sun/moon
      const celestialY = 80 + Math.sin(Date.now() * 0.0001) * 20
      ctx.fillStyle = currentColors.sun
      ctx.beginPath()
      ctx.arc(canvas.width - 150, celestialY, timeOfDay === "day" ? 40 : 30, 0, Math.PI * 2)
      ctx.fill()

      // Add sun rays for day
      if (timeOfDay === "day") {
        ctx.strokeStyle = currentColors.sun
        ctx.lineWidth = 2
        ctx.globalAlpha = 0.3
        for (let i = 0; i < 8; i++) {
          const angle = (i * Math.PI * 2) / 8
          const rayLength = 60
          ctx.beginPath()
          ctx.moveTo(canvas.width - 150 + Math.cos(angle) * 45, celestialY + Math.sin(angle) * 45)
          ctx.lineTo(
            canvas.width - 150 + Math.cos(angle) * (45 + rayLength),
            celestialY + Math.sin(angle) * (45 + rayLength),
          )
          ctx.stroke()
        }
        ctx.globalAlpha = 1
      }

      // Draw clouds
      clouds.forEach((cloud) => {
        ctx.fillStyle = currentColors.clouds
        ctx.globalAlpha = timeOfDay === "day" ? 0.8 : 0.4

        // Draw cloud as multiple circles
        for (let i = 0; i < 5; i++) {
          const x = cloud.x + (i * cloud.width) / 5
          const y = cloud.y + Math.sin((x + animationOffset) * 0.01) * 5
          const radius = cloud.height * (0.5 + Math.random() * 0.3)

          ctx.beginPath()
          ctx.arc(x, y, radius, 0, Math.PI * 2)
          ctx.fill()
        }

        // Move cloud
        cloud.x += cloud.speed
        if (cloud.x > canvas.width + cloud.width) {
          cloud.x = -cloud.width
        }
      })
      ctx.globalAlpha = 1

      // Draw mountain layers (back to front)
      mountainLayers.forEach((layer, layerIndex) => {
        ctx.fillStyle = layer.color
        ctx.globalAlpha = layer.opacity
        ctx.beginPath()

        const offsetX = (animationOffset * layer.speed) % 20
        ctx.moveTo(-offsetX, canvas.height)

        layer.heights.forEach((height, i) => {
          const x = i * 20 - offsetX
          ctx.lineTo(x, canvas.height - height)
        })

        ctx.lineTo(canvas.width + 20, canvas.height)
        ctx.closePath()
        ctx.fill()
      })
      ctx.globalAlpha = 1

      // Draw grass/ground
      const grassGradient = ctx.createLinearGradient(0, canvas.height * 0.8, 0, canvas.height)
      grassGradient.addColorStop(0, currentColors.grass)
      grassGradient.addColorStop(1, "#228B22")
      ctx.fillStyle = grassGradient
      ctx.fillRect(0, canvas.height * 0.8, canvas.width, canvas.height * 0.2)

      // Draw trees in foreground
      trees.forEach((tree) => {
        const treeX = tree.x - ((animationOffset * 2) % (canvas.width + 100))
        if (treeX > -50 && treeX < canvas.width + 50) {
          // Tree trunk
          ctx.fillStyle = "#8B4513"
          ctx.fillRect(treeX, canvas.height * 0.8 - tree.height, tree.width, tree.height)

          // Tree foliage
          ctx.fillStyle = currentColors.trees
          ctx.beginPath()
          ctx.arc(treeX + tree.width / 2, canvas.height * 0.8 - tree.height, tree.width * 1.5, 0, Math.PI * 2)
          ctx.fill()
        }
      })

      // Draw train tracks
      const trackY = canvas.height * 0.85
      ctx.strokeStyle = currentColors.trainTrack
      ctx.lineWidth = 4

      // Rails
      ctx.beginPath()
      ctx.moveTo(0, trackY)
      ctx.lineTo(canvas.width, trackY)
      ctx.stroke()

      ctx.beginPath()
      ctx.moveTo(0, trackY + 10)
      ctx.lineTo(canvas.width, trackY + 10)
      ctx.stroke()

      // Railroad ties
      ctx.lineWidth = 2
      const tieSpacing = 30
      for (let x = (animationOffset * 3) % tieSpacing; x < canvas.width; x += tieSpacing) {
        ctx.beginPath()
        ctx.moveTo(x, trackY - 5)
        ctx.lineTo(x, trackY + 15)
        ctx.stroke()
      }

      animationOffset += 1
      requestAnimationFrame(animate)
    }

    const animationId = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener("resize", resizeCanvas)
      cancelAnimationFrame(animationId)
    }
  }, [timeOfDay])

  return <canvas ref={canvasRef} className="absolute inset-0 z-0" />
}
