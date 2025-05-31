"use client"

import { useEffect, useRef } from "react"

interface EnhancedNaturalSceneryProps {
  timeOfDay: "day" | "night"
  transitionProgress?: number
  sunPosition?: number
  currentHour?: number
}

export function EnhancedNaturalScenery({
  timeOfDay,
  transitionProgress = 0,
  sunPosition = 0.5,
  currentHour = 12,
}: EnhancedNaturalSceneryProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Enhanced color palettes with more realistic transitions
    const getColors = (hour: number) => {
      // Dawn (5-7 AM)
      if (hour >= 5 && hour < 7) {
        const progress = (hour - 5) / 2
        return {
          skyTop: interpolateColor("#191970", "#FF6B6B", progress),
          skyBottom: interpolateColor("#4169E1", "#FFE4B5", progress),
          mountains: ["#4A4A4A", "#5A5A5A", "#6A6A6A", "#7A7A7A"],
          trees: "#2F4F2F",
          grass: "#228B22",
          water: "#4682B4",
          sun: "#FFD700",
          clouds: "#FFB6C1",
        }
      }
      // Day (7 AM - 5 PM)
      else if (hour >= 7 && hour < 17) {
        return {
          skyTop: "#87CEEB",
          skyBottom: "#E0F6FF",
          mountains: ["#8B7355", "#A0522D", "#CD853F", "#DEB887"],
          trees: "#228B22",
          grass: "#32CD32",
          water: "#4682B4",
          sun: "#FFD700",
          clouds: "#FFFFFF",
        }
      }
      // Dusk (5-7 PM)
      else if (hour >= 17 && hour < 19) {
        const progress = (hour - 17) / 2
        return {
          skyTop: interpolateColor("#87CEEB", "#FF4500", progress),
          skyBottom: interpolateColor("#E0F6FF", "#FF6347", progress),
          mountains: ["#8B4513", "#A0522D", "#CD853F", "#DEB887"],
          trees: "#006400",
          grass: "#228B22",
          water: "#4682B4",
          sun: "#FF4500",
          clouds: "#FFB6C1",
        }
      }
      // Night (7 PM - 5 AM)
      else {
        return {
          skyTop: "#191970",
          skyBottom: "#000080",
          mountains: ["#2F4F4F", "#36454F", "#414A4C", "#36454F"],
          trees: "#013220",
          grass: "#006400",
          water: "#191970",
          sun: "#F5F5DC", // Moon
          clouds: "#C0C0C0",
        }
      }
    }

    const currentColors = getColors(currentHour)

    // Helper function to interpolate colors
    function interpolateColor(color1: string, color2: string, factor: number): string {
      const c1 = hexToRgb(color1)
      const c2 = hexToRgb(color2)

      const r = Math.round(c1.r + factor * (c2.r - c1.r))
      const g = Math.round(c1.g + factor * (c2.g - c1.g))
      const b = Math.round(c1.b + factor * (c2.b - c1.b))

      return `rgb(${r}, ${g}, ${b})`
    }

    function hexToRgb(hex: string): { r: number; g: number; b: number } {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
      return result
        ? {
            r: Number.parseInt(result[1], 16),
            g: Number.parseInt(result[2], 16),
            b: Number.parseInt(result[3], 16),
          }
        : { r: 0, g: 0, b: 0 }
    }

    // Set canvas to full screen
    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    resizeCanvas()
    window.addEventListener("resize", resizeCanvas)

    // Enhanced mountain layers with more realistic shapes
    const mountainLayers = [
      { heights: [], speed: 0.05, color: currentColors.mountains[0], opacity: 0.9, detail: "high" },
      { heights: [], speed: 0.15, color: currentColors.mountains[1], opacity: 0.8, detail: "medium" },
      { heights: [], speed: 0.25, color: currentColors.mountains[2], opacity: 0.7, detail: "medium" },
      { heights: [], speed: 0.4, color: currentColors.mountains[3], opacity: 0.6, detail: "low" },
    ]

    // Generate more realistic mountain shapes
    mountainLayers.forEach((layer, layerIndex) => {
      const baseHeight = canvas.height * (0.2 + layerIndex * 0.08)
      const variation = canvas.height * (0.15 - layerIndex * 0.02)

      layer.heights = []
      for (let x = 0; x <= canvas.width + 200; x += 10) {
        // Create more realistic mountain profiles
        const primaryWave = Math.sin(x * 0.008 + layerIndex) * variation
        const secondaryWave = Math.sin(x * 0.02 + layerIndex * 2) * variation * 0.3
        const detailWave = Math.sin(x * 0.05 + layerIndex * 3) * variation * 0.1

        const height = baseHeight + primaryWave + secondaryWave + detailWave
        layer.heights.push(Math.max(height, canvas.height * 0.1))
      }
    })

    // Enhanced forest with different tree types
    const forestElements: { x: number; height: number; width: number; type: "pine" | "oak" | "birch" }[] = []
    for (let i = 0; i < canvas.width / 15; i++) {
      const treeTypes: ("pine" | "oak" | "birch")[] = ["pine", "oak", "birch"]
      forestElements.push({
        x: i * 15 + Math.random() * 10,
        height: 30 + Math.random() * 80,
        width: 6 + Math.random() * 16,
        type: treeTypes[Math.floor(Math.random() * treeTypes.length)],
      })
    }

    // Water features (rivers/lakes)
    const waterFeatures: { x: number; y: number; width: number; height: number }[] = []
    for (let i = 0; i < 3; i++) {
      waterFeatures.push({
        x: (canvas.width / 4) * i + Math.random() * 100,
        y: canvas.height * 0.75 + Math.random() * 50,
        width: 80 + Math.random() * 120,
        height: 20 + Math.random() * 30,
      })
    }

    // Enhanced clouds with more realistic formations
    const cloudFormations: {
      x: number
      y: number
      segments: { x: number; y: number; radius: number }[]
      speed: number
      opacity: number
    }[] = []

    for (let i = 0; i < 12; i++) {
      const cloud = {
        x: Math.random() * canvas.width,
        y: 30 + Math.random() * 120,
        segments: [] as { x: number; y: number; radius: number }[],
        speed: 0.1 + Math.random() * 0.2,
        opacity: 0.6 + Math.random() * 0.4,
      }

      // Create more realistic cloud shapes
      const segmentCount = 6 + Math.floor(Math.random() * 8)
      for (let j = 0; j < segmentCount; j++) {
        cloud.segments.push({
          x: (j - segmentCount / 2) * 25 + Math.random() * 20,
          y: Math.random() * 20 - 10,
          radius: 15 + Math.random() * 25,
        })
      }

      cloudFormations.push(cloud)
    }

    // Birds for added life
    const birds: { x: number; y: number; wingPhase: number; speed: number }[] = []
    for (let i = 0; i < 8; i++) {
      birds.push({
        x: Math.random() * canvas.width,
        y: 100 + Math.random() * 200,
        wingPhase: Math.random() * Math.PI * 2,
        speed: 0.5 + Math.random() * 1,
      })
    }

    let animationOffset = 0

    // Enhanced animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw enhanced sky gradient with atmospheric perspective
      const skyGradient = ctx.createLinearGradient(0, 0, 0, canvas.height * 0.8)
      skyGradient.addColorStop(0, currentColors.skyTop)
      skyGradient.addColorStop(0.3, currentColors.skyBottom)
      skyGradient.addColorStop(1, currentColors.skyBottom)
      ctx.fillStyle = skyGradient
      ctx.fillRect(0, 0, canvas.width, canvas.height * 0.8)

      // Draw sun/moon with realistic positioning
      const celestialX = canvas.width * (0.1 + sunPosition * 0.8)
      const celestialY = 60 + Math.sin(sunPosition * Math.PI) * -40

      // Add atmospheric glow
      const glowGradient = ctx.createRadialGradient(celestialX, celestialY, 0, celestialX, celestialY, 80)
      if (timeOfDay === "day") {
        glowGradient.addColorStop(0, "rgba(255, 215, 0, 0.3)")
        glowGradient.addColorStop(1, "rgba(255, 215, 0, 0)")
      } else {
        glowGradient.addColorStop(0, "rgba(245, 245, 220, 0.2)")
        glowGradient.addColorStop(1, "rgba(245, 245, 220, 0)")
      }
      ctx.fillStyle = glowGradient
      ctx.beginPath()
      ctx.arc(celestialX, celestialY, 80, 0, Math.PI * 2)
      ctx.fill()

      // Draw sun/moon
      ctx.fillStyle = currentColors.sun
      ctx.beginPath()
      ctx.arc(celestialX, celestialY, timeOfDay === "day" ? 35 : 25, 0, Math.PI * 2)
      ctx.fill()

      // Add sun rays for day
      if (timeOfDay === "day") {
        ctx.strokeStyle = currentColors.sun
        ctx.lineWidth = 2
        ctx.globalAlpha = 0.4
        for (let i = 0; i < 12; i++) {
          const angle = (i * Math.PI * 2) / 12 + animationOffset * 0.01
          const rayLength = 50 + Math.sin(animationOffset * 0.02 + i) * 10
          ctx.beginPath()
          ctx.moveTo(celestialX + Math.cos(angle) * 40, celestialY + Math.sin(angle) * 40)
          ctx.lineTo(celestialX + Math.cos(angle) * (40 + rayLength), celestialY + Math.sin(angle) * (40 + rayLength))
          ctx.stroke()
        }
        ctx.globalAlpha = 1
      }

      // Draw enhanced clouds
      cloudFormations.forEach((cloud) => {
        ctx.globalAlpha = cloud.opacity * (timeOfDay === "day" ? 0.9 : 0.5)

        cloud.segments.forEach((segment) => {
          const x = cloud.x + segment.x
          const y = cloud.y + segment.y + Math.sin((x + animationOffset) * 0.01) * 3

          ctx.fillStyle = currentColors.clouds
          ctx.beginPath()
          ctx.arc(x, y, segment.radius, 0, Math.PI * 2)
          ctx.fill()
        })

        cloud.x += cloud.speed
        if (cloud.x > canvas.width + 150) {
          cloud.x = -150
        }
      })
      ctx.globalAlpha = 1

      // Draw mountain layers with enhanced detail
      mountainLayers.forEach((layer, layerIndex) => {
        ctx.fillStyle = layer.color
        ctx.globalAlpha = layer.opacity
        ctx.beginPath()

        const offsetX = (animationOffset * layer.speed) % 10
        ctx.moveTo(-offsetX, canvas.height)

        layer.heights.forEach((height, i) => {
          const x = i * 10 - offsetX
          ctx.lineTo(x, canvas.height - height)
        })

        ctx.lineTo(canvas.width + 20, canvas.height)
        ctx.closePath()
        ctx.fill()

        // Add mountain details for closer layers
        if (layerIndex < 2) {
          ctx.globalAlpha = layer.opacity * 0.3
          ctx.strokeStyle = layer.color
          ctx.lineWidth = 1

          // Add ridge lines
          for (let i = 0; i < layer.heights.length - 1; i += 5) {
            const x1 = i * 10 - offsetX
            const x2 = (i + 5) * 10 - offsetX
            const y1 = canvas.height - layer.heights[i]
            const y2 = canvas.height - layer.heights[i + 5] || y1

            if (y1 < y2) {
              // Only draw on slopes facing away
              ctx.beginPath()
              ctx.moveTo(x1, y1)
              ctx.lineTo(x1 + 5, y1 + 10)
              ctx.stroke()
            }
          }
        }
      })
      ctx.globalAlpha = 1

      // Draw water features with reflections
      waterFeatures.forEach((water) => {
        const waterX = water.x - ((animationOffset * 1.5) % (canvas.width + 200))
        if (waterX > -water.width && waterX < canvas.width + water.width) {
          // Water surface
          const waterGradient = ctx.createLinearGradient(waterX, water.y, waterX, water.y + water.height)
          waterGradient.addColorStop(0, currentColors.water)
          waterGradient.addColorStop(1, currentColors.water + "AA")
          ctx.fillStyle = waterGradient
          ctx.fillRect(waterX, water.y, water.width, water.height)

          // Water ripples
          ctx.strokeStyle = currentColors.water
          ctx.lineWidth = 1
          ctx.globalAlpha = 0.5
          for (let i = 0; i < 3; i++) {
            const rippleY = water.y + (i + 1) * (water.height / 4)
            ctx.beginPath()
            ctx.moveTo(waterX, rippleY)
            for (let x = 0; x < water.width; x += 5) {
              const waveY = rippleY + Math.sin((x + animationOffset * 2) * 0.1) * 2
              ctx.lineTo(waterX + x, waveY)
            }
            ctx.stroke()
          }
          ctx.globalAlpha = 1
        }
      })

      // Draw enhanced grass/ground with texture
      const grassGradient = ctx.createLinearGradient(0, canvas.height * 0.8, 0, canvas.height)
      grassGradient.addColorStop(0, currentColors.grass)
      grassGradient.addColorStop(0.7, currentColors.grass)
      grassGradient.addColorStop(1, "#2F4F2F")
      ctx.fillStyle = grassGradient
      ctx.fillRect(0, canvas.height * 0.8, canvas.width, canvas.height * 0.2)

      // Add grass texture
      ctx.strokeStyle = currentColors.grass
      ctx.lineWidth = 1
      ctx.globalAlpha = 0.3
      for (let x = 0; x < canvas.width; x += 3) {
        const grassHeight = 5 + Math.random() * 8
        const grassX = x + Math.sin((x + animationOffset) * 0.1) * 2
        ctx.beginPath()
        ctx.moveTo(grassX, canvas.height * 0.8)
        ctx.lineTo(grassX + Math.random() * 2 - 1, canvas.height * 0.8 - grassHeight)
        ctx.stroke()
      }
      ctx.globalAlpha = 1

      // Draw enhanced forest
      forestElements.forEach((tree) => {
        const treeX = tree.x - ((animationOffset * 2.5) % (canvas.width + 100))
        if (treeX > -50 && treeX < canvas.width + 50) {
          drawEnhancedTree(ctx, treeX, canvas.height * 0.8, tree.height, tree.width, tree.type, currentColors.trees)
        }
      })

      // Draw birds
      birds.forEach((bird) => {
        bird.x += bird.speed
        bird.wingPhase += 0.3

        if (bird.x > canvas.width + 20) {
          bird.x = -20
          bird.y = 100 + Math.random() * 200
        }

        drawBird(ctx, bird.x, bird.y, bird.wingPhase, timeOfDay === "day" ? "#000" : "#FFF")
      })

      // Draw train tracks with enhanced detail
      drawEnhancedTracks(ctx, canvas.height * 0.85, animationOffset, currentColors)

      animationOffset += 1
      requestAnimationFrame(animate)
    }

    // Enhanced tree drawing function
    const drawEnhancedTree = (
      ctx: CanvasRenderingContext2D,
      x: number,
      groundY: number,
      height: number,
      width: number,
      type: "pine" | "oak" | "birch",
      treeColor: string,
    ) => {
      switch (type) {
        case "pine":
          // Pine tree trunk
          ctx.fillStyle = "#8B4513"
          ctx.fillRect(x - width / 8, groundY - height, width / 4, height)

          // Pine needles (triangular layers)
          ctx.fillStyle = treeColor
          for (let i = 0; i < 4; i++) {
            const layerY = groundY - height + (i * height) / 5
            const layerWidth = width * (1.5 - i * 0.2)
            ctx.beginPath()
            ctx.moveTo(x, layerY - height / 5)
            ctx.lineTo(x - layerWidth / 2, layerY)
            ctx.lineTo(x + layerWidth / 2, layerY)
            ctx.closePath()
            ctx.fill()
          }
          break

        case "oak":
          // Oak tree trunk
          ctx.fillStyle = "#8B4513"
          ctx.fillRect(x - width / 6, groundY - height * 0.7, width / 3, height * 0.7)

          // Oak foliage (irregular circles)
          ctx.fillStyle = treeColor
          for (let i = 0; i < 5; i++) {
            const offsetX = (Math.random() - 0.5) * width
            const offsetY = (Math.random() - 0.5) * height * 0.4
            const radius = width * (0.4 + Math.random() * 0.3)
            ctx.beginPath()
            ctx.arc(x + offsetX, groundY - height + offsetY, radius, 0, Math.PI * 2)
            ctx.fill()
          }
          break

        case "birch":
          // Birch tree trunk (white with black marks)
          ctx.fillStyle = "#F5F5DC"
          ctx.fillRect(x - width / 10, groundY - height, width / 5, height)

          // Birch bark marks
          ctx.fillStyle = "#000"
          for (let i = 0; i < height / 10; i++) {
            const markY = groundY - height + i * 10
            ctx.fillRect(x - width / 10, markY, width / 5, 2)
          }

          // Birch leaves (small oval)
          ctx.fillStyle = treeColor
          ctx.beginPath()
          ctx.ellipse(x, groundY - height, width * 0.8, height * 0.4, 0, 0, Math.PI * 2)
          ctx.fill()
          break
      }
    }

    // Bird drawing function
    const drawBird = (ctx: CanvasRenderingContext2D, x: number, y: number, wingPhase: number, color: string) => {
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.lineCap = "round"

      const wingSpread = Math.sin(wingPhase) * 8 + 8

      // Bird body
      ctx.beginPath()
      ctx.moveTo(x - 3, y)
      ctx.lineTo(x + 3, y)
      ctx.stroke()

      // Wings
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x - wingSpread, y - 3)
      ctx.moveTo(x, y)
      ctx.lineTo(x + wingSpread, y - 3)
      ctx.stroke()
    }

    // Enhanced track drawing
    const drawEnhancedTracks = (ctx: CanvasRenderingContext2D, trackY: number, offset: number, colors: any) => {
      // Rails with metallic sheen
      const railGradient = ctx.createLinearGradient(0, trackY - 2, 0, trackY + 2)
      railGradient.addColorStop(0, "#C0C0C0")
      railGradient.addColorStop(0.5, "#808080")
      railGradient.addColorStop(1, "#404040")

      ctx.fillStyle = railGradient
      ctx.fillRect(0, trackY - 2, canvas.width, 4)
      ctx.fillRect(0, trackY + 8, canvas.width, 4)

      // Railroad ties with wood texture
      ctx.fillStyle = "#8B4513"
      const tieSpacing = 40
      for (let x = (offset * 3) % tieSpacing; x < canvas.width; x += tieSpacing) {
        ctx.fillRect(x - 15, trackY - 8, 30, 20)

        // Wood grain
        ctx.strokeStyle = "#654321"
        ctx.lineWidth = 1
        for (let i = 0; i < 3; i++) {
          ctx.beginPath()
          ctx.moveTo(x - 12 + i * 8, trackY - 6)
          ctx.lineTo(x - 12 + i * 8, trackY + 6)
          ctx.stroke()
        }
      }

      // Gravel between ties
      ctx.fillStyle = "#696969"
      for (let x = 0; x < canvas.width; x += 5) {
        for (let y = trackY - 15; y < trackY + 25; y += 5) {
          if (Math.random() > 0.7) {
            ctx.beginPath()
            ctx.arc(x + Math.random() * 5, y + Math.random() * 5, 1 + Math.random(), 0, Math.PI * 2)
            ctx.fill()
          }
        }
      }
    }

    const animationId = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener("resize", resizeCanvas)
      cancelAnimationFrame(animationId)
    }
  }, [timeOfDay, transitionProgress, sunPosition, currentHour])

  return <canvas ref={canvasRef} className="absolute inset-0 z-0" />
}
