"use client"

import { useEffect, useRef } from "react"
import { interpolateColor, interpolateRgba } from "@/utils/color-utils"

interface StaticCityscapeProps {
  timeOfDay: "day" | "night"
  weather: "rain"
  transitionProgress?: number
}

export function StaticCityscape({ timeOfDay, weather, transitionProgress = 0 }: StaticCityscapeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const prevTimeOfDayRef = useRef(timeOfDay)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Colors based on lofi painterly style
    const colors = {
      // Night colors (lofi style)
      night: {
        sky: "#1A2B3C", // Deep blue night sky
        skyTop: "#0F1C2C", // Darker blue at top
        skyBottom: "#1A2B3C", // Slightly lighter at horizon
        ground: "#1A2A25", // Dark green-blue ground
        buildings: [
          "#3A3028", // Brown-gray
          "#2D2A25", // Dark brown
          "#3A322A", // Medium brown
          "#2A2520", // Darker brown
          "#302B25", // Brown-gray
        ],
        clouds: "#FFFFFF", // White clouds
        trees: {
          leaves: "#1A3A25", // Dark green
          trunk: "#2A1A10", // Dark brown
          highlight: "#1A2A20", // Darker green
        },
        road: "#1A1A1A", // Very dark gray
        roadLines: "#4A4A4A", // Medium gray
        busStop: {
          frame: "#2A2A2A", // Dark gray frame
          glass: "rgba(180, 220, 255, 0.2)", // Transparent blue glass
          roof: "#2A2A35", // Dark blue-gray
          light: "#E5B87A", // Warm golden light
          interior: "#E5B87A", // Warm golden interior
          sign: "#3A5A8A", // Blue bus sign
        },
        windows: [
          "rgba(229, 184, 122, 0.5)", // Warm yellow glow
          "rgba(229, 184, 122, 0.3)", // Dimmer warm glow
          "rgba(229, 184, 122, 0.7)", // Brighter warm glow
          "rgba(180, 220, 255, 0.5)", // Blue-white glow (TV/screen)
          "rgba(255, 160, 120, 0.4)", // Warm orange glow
        ],
        figure: "rgba(30, 30, 30, 0.9)", // Dark silhouette
      },
      // We'll keep day colors but they won't be used since we're only using night mode
      day: {
        sky: "#1A2B3C",
        skyTop: "#0F1C2C",
        skyBottom: "#1A2B3C",
        ground: "#1A2A25",
        buildings: ["#3A3028", "#2D2A25", "#3A322A", "#2A2520", "#302B25"],
        clouds: "#FFFFFF",
        trees: {
          leaves: "#1A3A25",
          trunk: "#2A1A10",
          highlight: "#1A2A20",
        },
        road: "#1A1A1A",
        roadLines: "#4A4A4A",
        busStop: {
          frame: "#2A2A2A",
          glass: "rgba(180, 220, 255, 0.2)",
          roof: "#2A2A35",
          light: "#E5B87A",
          interior: "#E5B87A",
          sign: "#3A5A8A",
        },
        windows: [
          "rgba(229, 184, 122, 0.5)",
          "rgba(229, 184, 122, 0.3)",
          "rgba(229, 184, 122, 0.7)",
          "rgba(180, 220, 255, 0.5)",
          "rgba(255, 160, 120, 0.4)",
        ],
        figure: "rgba(30, 30, 30, 0.9)",
      },
    }

    // Get interpolated colors based on transition progress
    const getTransitionColors = () => {
      const fromTimeOfDay = transitionProgress > 0 ? prevTimeOfDayRef.current : timeOfDay
      const toTimeOfDay = transitionProgress > 0 ? timeOfDay : timeOfDay
      const progress = transitionProgress

      const fromColors = colors[fromTimeOfDay]
      const toColors = colors[toTimeOfDay]

      // Create a new color object with interpolated values
      return {
        sky: interpolateColor(fromColors.sky, toColors.sky, progress),
        skyTop: interpolateColor(fromColors.skyTop, toColors.skyTop, progress),
        skyBottom: interpolateColor(fromColors.skyBottom, toColors.skyBottom, progress),
        ground: interpolateColor(fromColors.ground, toColors.ground, progress),
        buildings: fromColors.buildings.map((color, i) => interpolateColor(color, toColors.buildings[i], progress)),
        clouds: interpolateColor(fromColors.clouds, toColors.clouds, progress),
        trees: {
          leaves: interpolateColor(fromColors.trees.leaves, toColors.trees.leaves, progress),
          trunk: interpolateColor(fromColors.trees.trunk, toColors.trees.trunk, progress),
          highlight: interpolateColor(fromColors.trees.highlight, toColors.trees.highlight, progress),
        },
        road: interpolateColor(fromColors.road, toColors.road, progress),
        roadLines: interpolateColor(fromColors.roadLines, toColors.roadLines, progress),
        busStop: {
          frame: interpolateColor(fromColors.busStop.frame, toColors.busStop.frame, progress),
          glass: interpolateRgba(fromColors.busStop.glass, toColors.busStop.glass, progress),
          roof: interpolateColor(fromColors.busStop.roof, toColors.busStop.roof, progress),
          light: interpolateColor(fromColors.busStop.light, toColors.busStop.light, progress),
          interior: interpolateColor(fromColors.busStop.interior, toColors.busStop.interior, progress),
          sign: interpolateColor(fromColors.busStop.sign, toColors.busStop.sign, progress),
        },
        windows: fromColors.windows.map((color, i) => interpolateRgba(color, toColors.windows[i], progress)),
        figure: interpolateRgba(fromColors.figure, toColors.figure, progress),
      }
    }

    // Apply a painterly effect to the canvas
    const applyPainterlyEffect = (ctx: CanvasRenderingContext2D) => {
      // Create a slightly textured overlay
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const data = imageData.data

      // Add slight noise and softness to create a painterly effect
      for (let i = 0; i < data.length; i += 4) {
        // Add subtle noise
        const noise = Math.random() * 8 - 4
        data[i] = Math.max(0, Math.min(255, data[i] + noise))
        data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise))
        data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise))
      }

      ctx.putImageData(imageData, 0, 0)

      // Apply a very subtle blur for softness
      ctx.globalAlpha = 0.3
      ctx.drawImage(canvas, 0, 0, canvas.width, canvas.height)
      ctx.globalAlpha = 1.0
    }

    // Helper function to adjust color brightness
    const adjustColor = (hex: string, amount: number): string => {
      // Remove the # if present
      hex = hex.replace(/^#/, "")

      // Parse the hex values properly
      let r = Number.parseInt(hex.substring(0, 2), 16)
      let g = Number.parseInt(hex.substring(2, 4), 16)
      let b = Number.parseInt(hex.substring(4, 6), 16)

      // Adjust values
      r = Math.max(0, Math.min(255, Math.round(r + amount)))
      g = Math.max(0, Math.min(255, Math.round(g + amount)))
      b = Math.max(0, Math.min(255, Math.round(b + amount)))

      // Convert back to hex with proper padding
      return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`
    }

    // Draw buildings with windows in a painterly style with organic variations
    const drawBuildings = (ctx: CanvasRenderingContext2D, buildingColors: string[], windowColors: string[]) => {
      // Define varied apartment buildings with organic shapes
      const buildings = [
        // Each building has a base position, width, height, and can have offsets for organic shape
        {
          x: 0,
          width: canvas.width * 0.15,
          height: canvas.height * 0.5,
          offsets: [0, -5, -8, -12, -15, -10, -5, 0], // Roof shape variations
          windowPattern: "random",
          windowDensity: 0.7,
        },
        {
          x: canvas.width * 0.15,
          width: canvas.width * 0.12,
          height: canvas.height * 0.45,
          offsets: [0, 5, 10, 15, 15, 10, 5, 0], // Different roof shape
          windowPattern: "grid",
          windowDensity: 0.6,
        },
        {
          x: canvas.width * 0.27,
          width: canvas.width * 0.18,
          height: canvas.height * 0.55,
          offsets: [0, -8, -15, -20, -18, -15, -8, 0], // Taller building with dip
          windowPattern: "random",
          windowDensity: 0.65,
        },
        {
          x: canvas.width * 0.45,
          width: canvas.width * 0.15,
          height: canvas.height * 0.5,
          offsets: [0, 5, 8, 10, 8, 5, 0, -5], // Asymmetric roof
          windowPattern: "floors",
          windowDensity: 0.7,
        },
        {
          x: canvas.width * 0.6,
          width: canvas.width * 0.2,
          height: canvas.height * 0.48,
          offsets: [0, 10, 15, 10, 5, 0, -5, -10], // Wave-like roof
          windowPattern: "random",
          windowDensity: 0.6,
        },
        {
          x: canvas.width * 0.8,
          width: canvas.width * 0.2,
          height: canvas.height * 0.52,
          offsets: [0, -5, -10, -15, -10, -5, 0, 5], // Another variation
          windowPattern: "grid",
          windowDensity: 0.65,
        },
      ]

      buildings.forEach((building, index) => {
        const colorIndex = index % buildingColors.length

        // Create path for building with organic roof shape
        ctx.beginPath()
        ctx.moveTo(building.x, canvas.height * 0.7) // Bottom-left corner

        // Draw left side
        ctx.lineTo(building.x, canvas.height * 0.7 - building.height)

        // Draw roof with organic variations
        const segments = building.offsets.length
        const segmentWidth = building.width / (segments - 1)

        for (let i = 0; i < segments; i++) {
          ctx.lineTo(building.x + i * segmentWidth, canvas.height * 0.7 - building.height + building.offsets[i])
        }

        // Draw right side
        ctx.lineTo(building.x + building.width, canvas.height * 0.7)

        // Close the path
        ctx.closePath()

        // Fill building with gradient for depth
        const gradient = ctx.createLinearGradient(
          building.x,
          canvas.height * 0.7 - building.height,
          building.x + building.width,
          canvas.height * 0.7,
        )

        // Use fixed adjustments instead of random ones for more stability
        const baseColor = buildingColors[colorIndex]
        gradient.addColorStop(0, adjustColor(baseColor, 5))
        gradient.addColorStop(0.3, baseColor)
        gradient.addColorStop(0.7, adjustColor(baseColor, -5))
        gradient.addColorStop(1, adjustColor(baseColor, -10))

        ctx.fillStyle = gradient
        ctx.fill()

        // Add texture/weathering to buildings
        ctx.globalAlpha = 0.1
        for (let i = 0; i < 5; i++) {
          const streakX = building.x + Math.random() * building.width
          const streakTop = canvas.height * 0.7 - building.height + Math.random() * building.height * 0.3
          const streakHeight = Math.random() * building.height * 0.7

          ctx.beginPath()
          ctx.moveTo(streakX, streakTop)
          ctx.lineTo(streakX + Math.random() * 5 - 2.5, streakTop + streakHeight)
          ctx.strokeStyle = i % 2 === 0 ? "#000000" : "#FFFFFF"
          ctx.lineWidth = Math.random() * 2 + 0.5
          ctx.stroke()
        }
        ctx.globalAlpha = 1.0

        // Draw windows based on pattern type
        const windowSize = 6
        const windowSpacing = 15

        if (building.windowPattern === "random") {
          // Random scattered windows
          const windowsPerRow = Math.floor(building.width / windowSpacing) - 1
          const windowsPerColumn = Math.floor(building.height / windowSpacing) - 1

          for (let row = 1; row <= windowsPerColumn; row++) {
            for (let col = 1; col <= windowsPerRow; col++) {
              // Only draw some windows based on density
              if (Math.random() > 1 - building.windowDensity) {
                // Choose a random window color
                const windowColorIndex = Math.floor(Math.random() * windowColors.length)
                ctx.fillStyle = windowColors[windowColorIndex]

                // Add slight position variations for organic feel
                const offsetX = Math.random() * 3 - 1.5
                const offsetY = Math.random() * 3 - 1.5

                // Draw window with slight glow
                ctx.beginPath()
                ctx.rect(
                  building.x + col * windowSpacing + offsetX,
                  canvas.height * 0.7 - building.height + row * windowSpacing + offsetY,
                  windowSize + Math.random() * 2 - 1, // Slight size variation
                  windowSize + Math.random() * 2 - 1,
                )
                ctx.fill()

                // Add glow effect
                const glow = ctx.createRadialGradient(
                  building.x + col * windowSpacing + windowSize / 2 + offsetX,
                  canvas.height * 0.7 - building.height + row * windowSpacing + windowSize / 2 + offsetY,
                  0,
                  building.x + col * windowSpacing + windowSize / 2 + offsetX,
                  canvas.height * 0.7 - building.height + row * windowSpacing + windowSize / 2 + offsetY,
                  windowSize * 2,
                )
                // Create a proper glow color based on the window color
                const windowColor = windowColors[windowColorIndex]
                const glowStart = windowColor.startsWith("rgba")
                  ? windowColor.replace(/[\d.]+\)$/, "0.3)")
                  : "rgba(229, 184, 122, 0.3)"
                const glowEnd = windowColor.startsWith("rgba")
                  ? windowColor.replace(/[\d.]+\)$/, "0)")
                  : "rgba(229, 184, 122, 0)"

                glow.addColorStop(0, glowStart)
                glow.addColorStop(1, glowEnd)

                ctx.fillStyle = glow
                ctx.beginPath()
                ctx.arc(
                  building.x + col * windowSpacing + windowSize / 2 + offsetX,
                  canvas.height * 0.7 - building.height + row * windowSpacing + windowSize / 2 + offsetY,
                  windowSize * 2,
                  0,
                  Math.PI * 2,
                )
                ctx.fill()
              }
            }
          }
        } else if (building.windowPattern === "grid") {
          // More organized grid pattern
          const windowsPerRow = Math.floor(building.width / windowSpacing) - 1
          const windowsPerColumn = Math.floor(building.height / windowSpacing) - 1

          for (let row = 1; row <= windowsPerColumn; row++) {
            // Some floors might be completely dark
            if (Math.random() > 0.2) {
              for (let col = 1; col <= windowsPerRow; col++) {
                // Only draw some windows based on density
                if (Math.random() > 1 - building.windowDensity) {
                  // Choose a random window color
                  const windowColorIndex = Math.floor(Math.random() * windowColors.length)
                  ctx.fillStyle = windowColors[windowColorIndex]

                  // Less variation for grid pattern
                  const offsetX = Math.random() * 1 - 0.5
                  const offsetY = Math.random() * 1 - 0.5

                  ctx.beginPath()
                  ctx.rect(
                    building.x + col * windowSpacing + offsetX,
                    canvas.height * 0.7 - building.height + row * windowSpacing + offsetY,
                    windowSize,
                    windowSize,
                  )
                  ctx.fill()

                  // Add glow effect
                  const glow = ctx.createRadialGradient(
                    building.x + col * windowSpacing + windowSize / 2 + offsetX,
                    canvas.height * 0.7 - building.height + row * windowSpacing + windowSize / 2 + offsetY,
                    0,
                    building.x + col * windowSpacing + windowSize / 2 + offsetX,
                    canvas.height * 0.7 - building.height + row * windowSpacing + windowSize / 2 + offsetY,
                    windowSize * 2,
                  )
                  // Create a proper glow color based on the window color
                  const windowColor = windowColors[windowColorIndex]
                  const glowStart = windowColor.startsWith("rgba")
                    ? windowColor.replace(/[\d.]+\)$/, "0.3)")
                    : "rgba(229, 184, 122, 0.3)"
                  const glowEnd = windowColor.startsWith("rgba")
                    ? windowColor.replace(/[\d.]+\)$/, "0)")
                    : "rgba(229, 184, 122, 0)"

                  glow.addColorStop(0, glowStart)
                  glow.addColorStop(1, glowEnd)

                  ctx.fillStyle = glow
                  ctx.beginPath()
                  ctx.arc(
                    building.x + col * windowSpacing + windowSize / 2 + offsetX,
                    canvas.height * 0.7 - building.height + row * windowSpacing + windowSize / 2 + offsetY,
                    windowSize * 2,
                    0,
                    Math.PI * 2,
                  )
                  ctx.fill()
                }
              }
            }
          }
        } else if (building.windowPattern === "floors") {
          // Windows organized by floors with gaps between floors
          const windowsPerRow = Math.floor(building.width / windowSpacing) - 1
          const floorsCount = Math.floor(building.height / (windowSpacing * 3)) // Larger gaps between floors

          for (let floor = 0; floor < floorsCount; floor++) {
            const floorY = canvas.height * 0.7 - building.height + floor * windowSpacing * 3 + windowSpacing

            for (let col = 1; col <= windowsPerRow; col++) {
              // Only draw some windows based on density
              if (Math.random() > 1 - building.windowDensity) {
                // Choose a random window color
                const windowColorIndex = Math.floor(Math.random() * windowColors.length)
                ctx.fillStyle = windowColors[windowColorIndex]

                const offsetX = Math.random() * 2 - 1

                ctx.beginPath()
                ctx.rect(
                  building.x + col * windowSpacing + offsetX,
                  floorY,
                  windowSize,
                  windowSize * 1.5, // Taller windows for this pattern
                )
                ctx.fill()

                // Add glow effect
                const glow = ctx.createRadialGradient(
                  building.x + col * windowSpacing + windowSize / 2 + offsetX,
                  floorY + windowSize * 0.75,
                  0,
                  building.x + col * windowSpacing + windowSize / 2 + offsetX,
                  floorY + windowSize * 0.75,
                  windowSize * 2,
                )
                // Create a proper glow color based on the window color
                const windowColor = windowColors[windowColorIndex]
                const glowStart = windowColor.startsWith("rgba")
                  ? windowColor.replace(/[\d.]+\)$/, "0.3)")
                  : "rgba(229, 184, 122, 0.3)"
                const glowEnd = windowColor.startsWith("rgba")
                  ? windowColor.replace(/[\d.]+\)$/, "0)")
                  : "rgba(229, 184, 122, 0)"

                glow.addColorStop(0, glowStart)
                glow.addColorStop(1, glowEnd)

                ctx.fillStyle = glow
                ctx.beginPath()
                ctx.arc(
                  building.x + col * windowSpacing + windowSize / 2 + offsetX,
                  floorY + windowSize * 0.75,
                  windowSize * 2,
                  0,
                  Math.PI * 2,
                )
                ctx.fill()
              }
            }
          }
        }
      })
    }

    // Draw road
    const drawRoad = (ctx: CanvasRenderingContext2D, roadColor: string, lineColor: string) => {
      const roadY = canvas.height * 0.7
      const roadHeight = 40

      // Draw road with gradient for depth
      const roadGradient = ctx.createLinearGradient(0, roadY - roadHeight / 2, 0, roadY + roadHeight / 2)
      roadGradient.addColorStop(0, adjustColor(roadColor, 5))
      roadGradient.addColorStop(0.5, roadColor)
      roadGradient.addColorStop(1, adjustColor(roadColor, -5))

      ctx.fillStyle = roadGradient
      ctx.fillRect(0, roadY - roadHeight / 2, canvas.width, roadHeight)

      // Add road texture/imperfections
      ctx.globalAlpha = 0.1
      for (let i = 0; i < canvas.width; i += 20) {
        if (Math.random() > 0.7) {
          ctx.fillStyle = Math.random() > 0.5 ? "#000000" : "#333333"
          ctx.beginPath()
          ctx.arc(
            i + Math.random() * 20,
            roadY + Math.random() * roadHeight - roadHeight / 2,
            Math.random() * 5 + 1,
            0,
            Math.PI * 2,
          )
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1.0

      // Draw center line (dashed) with slight imperfections
      ctx.strokeStyle = lineColor
      ctx.lineWidth = 2
      ctx.setLineDash([20, 20])

      ctx.beginPath()
      // Add slight waviness to the line
      let x = 0
      while (x < canvas.width) {
        const y = roadY + Math.sin(x / 100) * 1 // Slight waviness
        if (x === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
        x += 10
      }
      ctx.stroke()
      ctx.setLineDash([])
    }

    // Draw trees in a painterly style with more natural variations
    const drawTrees = (
      ctx: CanvasRenderingContext2D,
      treeColors: { leaves: string; trunk: string; highlight: string },
    ) => {
      // Define tree positions
      const trees = [
        { x: canvas.width * 0.25, size: 40, lean: -0.05, shape: "round" },
        { x: canvas.width * 0.75, size: 40, lean: 0.03, shape: "oval" },
      ]

      trees.forEach((tree) => {
        const groundY = canvas.height * 0.7

        // Draw trunk with gradient and slight lean
        const trunkWidth = tree.size / 4
        const trunkHeight = tree.size
        const trunkLean = tree.lean * trunkHeight // How much the trunk leans

        const trunkGradient = ctx.createLinearGradient(
          tree.x - trunkWidth / 2,
          groundY - trunkHeight,
          tree.x + trunkWidth / 2,
          groundY,
        )
        trunkGradient.addColorStop(0, treeColors.trunk)
        trunkGradient.addColorStop(1, adjustColor(treeColors.trunk, -10))

        // Draw trunk with slight curve for more natural look
        ctx.beginPath()
        ctx.moveTo(tree.x - trunkWidth / 2, groundY)
        ctx.bezierCurveTo(
          tree.x - trunkWidth / 2,
          groundY - trunkHeight * 0.6,
          tree.x - trunkWidth / 2 + trunkLean,
          groundY - trunkHeight * 0.6,
          tree.x - trunkWidth / 2 + trunkLean,
          groundY - trunkHeight,
        )
        ctx.lineTo(tree.x + trunkWidth / 2 + trunkLean, groundY - trunkHeight)
        ctx.bezierCurveTo(
          tree.x + trunkWidth / 2 + trunkLean,
          groundY - trunkHeight * 0.6,
          tree.x + trunkWidth / 2,
          groundY - trunkHeight * 0.6,
          tree.x + trunkWidth / 2,
          groundY,
        )
        ctx.closePath()

        ctx.fillStyle = trunkGradient
        ctx.fill()

        // Add trunk texture
        ctx.globalAlpha = 0.1
        for (let i = 0; i < 5; i++) {
          ctx.beginPath()
          ctx.moveTo(tree.x - trunkWidth / 2 + Math.random() * trunkWidth, groundY - Math.random() * trunkHeight * 0.2)
          ctx.lineTo(
            tree.x - trunkWidth / 2 + Math.random() * trunkWidth,
            groundY - Math.random() * trunkHeight * 0.8 - trunkHeight * 0.2,
          )
          ctx.strokeStyle = "#000000"
          ctx.lineWidth = Math.random() * 1 + 0.5
          ctx.stroke()
        }
        ctx.globalAlpha = 1.0

        // Draw foliage based on shape
        if (tree.shape === "round") {
          // Create a more natural-looking round foliage with multiple overlapping circles
          const foliageX = tree.x + trunkLean
          const foliageY = groundY - trunkHeight - tree.size / 2

          // Base foliage gradient
          const foliageGradient = ctx.createRadialGradient(foliageX, foliageY, 0, foliageX, foliageY, tree.size)
          foliageGradient.addColorStop(0, adjustColor(treeColors.leaves, 10))
          foliageGradient.addColorStop(0.7, treeColors.leaves)
          foliageGradient.addColorStop(1, adjustColor(treeColors.leaves, -10))

          ctx.fillStyle = foliageGradient

          // Draw multiple overlapping circles for more natural shape
          ctx.beginPath()
          ctx.arc(foliageX, foliageY, tree.size * 0.8, 0, Math.PI * 2)
          ctx.arc(foliageX + tree.size * 0.3, foliageY - tree.size * 0.1, tree.size * 0.6, 0, Math.PI * 2)
          ctx.arc(foliageX - tree.size * 0.3, foliageY - tree.size * 0.05, tree.size * 0.7, 0, Math.PI * 2)
          ctx.arc(foliageX, foliageY - tree.size * 0.4, tree.size * 0.6, 0, Math.PI * 2)
          ctx.fill()
        } else if (tree.shape === "oval") {
          // Create a more oval-shaped foliage for variety
          const foliageX = tree.x + trunkLean
          const foliageY = groundY - trunkHeight - tree.size / 2

          // Base foliage gradient
          const foliageGradient = ctx.createRadialGradient(foliageX, foliageY, 0, foliageX, foliageY, tree.size)
          foliageGradient.addColorStop(0, adjustColor(treeColors.leaves, 10))
          foliageGradient.addColorStop(0.7, treeColors.leaves)
          foliageGradient.addColorStop(1, adjustColor(treeColors.leaves, -10))

          ctx.fillStyle = foliageGradient

          // Draw oval shape using bezier curves
          ctx.beginPath()
          ctx.moveTo(foliageX, foliageY - tree.size)
          ctx.bezierCurveTo(
            foliageX + tree.size,
            foliageY - tree.size,
            foliageX + tree.size,
            foliageY + tree.size * 0.5,
            foliageX,
            foliageY + tree.size * 0.5,
          )
          ctx.bezierCurveTo(
            foliageX - tree.size,
            foliageY + tree.size * 0.5,
            foliageX - tree.size,
            foliageY - tree.size,
            foliageX,
            foliageY - tree.size,
          )
          ctx.fill()

          // Add some smaller circles for texture
          ctx.beginPath()
          ctx.arc(foliageX + tree.size * 0.3, foliageY - tree.size * 0.3, tree.size * 0.4, 0, Math.PI * 2)
          ctx.arc(foliageX - tree.size * 0.3, foliageY - tree.size * 0.4, tree.size * 0.3, 0, Math.PI * 2)
          ctx.fill()
        }
      })
    }

    // Draw realistic bus stop with sitting figure
    const drawBusStop = (
      ctx: CanvasRenderingContext2D,
      busStopColors: { frame: string; glass: string; roof: string; light: string; interior: string; sign: string },
      figureColor: string,
      x: number,
      isFemale = false,
    ) => {
      const roadY = canvas.height * 0.7

      // Draw bus stop shelter with more realistic shape
      const shelterWidth = 80
      const shelterHeight = 70
      const shelterX = x - shelterWidth / 2
      const shelterY = roadY - shelterHeight

      // Draw shelter frame
      ctx.strokeStyle = busStopColors.frame
      ctx.lineWidth = 3

      // Back panel (glass)
      ctx.fillStyle = busStopColors.glass
      ctx.beginPath()
      ctx.rect(shelterX, shelterY, shelterWidth, shelterHeight - 10)
      ctx.fill()
      ctx.stroke()

      // Side panels (glass)
      ctx.beginPath()
      ctx.rect(shelterX, shelterY, 10, shelterHeight - 10)
      ctx.fill()
      ctx.stroke()

      ctx.beginPath()
      ctx.rect(shelterX + shelterWidth - 10, shelterY, 10, shelterHeight - 10)
      ctx.fill()
      ctx.stroke()

      // Roof
      ctx.fillStyle = busStopColors.roof
      ctx.beginPath()
      ctx.moveTo(shelterX - 5, shelterY)
      ctx.lineTo(shelterX + shelterWidth + 5, shelterY)
      ctx.lineTo(shelterX + shelterWidth + 10, shelterY - 8)
      ctx.lineTo(shelterX - 10, shelterY - 8)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()

      // Bus stop sign
      ctx.fillStyle = busStopColors.sign
      ctx.beginPath()
      ctx.rect(shelterX + shelterWidth + 15, shelterY + 10, 8, 50)
      ctx.fill()
      ctx.stroke()

      // Bus icon on sign
      ctx.fillStyle = "#FFFFFF"
      ctx.beginPath()
      ctx.rect(shelterX + shelterWidth + 13, shelterY + 15, 12, 15)
      ctx.fill()

      // Bench
      ctx.fillStyle = "#4A3520" // Wood color
      ctx.beginPath()
      ctx.rect(shelterX + 15, shelterY + shelterHeight - 25, shelterWidth - 30, 5)
      ctx.fill()
      ctx.stroke()

      // Bench legs
      ctx.beginPath()
      ctx.rect(shelterX + 20, shelterY + shelterHeight - 20, 5, 10)
      ctx.rect(shelterX + shelterWidth - 25, shelterY + shelterHeight - 20, 5, 10)
      ctx.fill()
      ctx.stroke()

      // Light on top of shelter with glow
      const lightX = shelterX + shelterWidth - 15
      const lightY = shelterY - 4

      // Light glow
      const lightGlow = ctx.createRadialGradient(lightX, lightY, 0, lightX, lightY, 20)
      lightGlow.addColorStop(0, "rgba(229, 184, 122, 0.8)")
      lightGlow.addColorStop(0.5, "rgba(229, 184, 122, 0.3)")
      lightGlow.addColorStop(1, "rgba(229, 184, 122, 0)")

      ctx.fillStyle = lightGlow
      ctx.beginPath()
      ctx.arc(lightX, lightY, 20, 0, Math.PI * 2)
      ctx.fill()

      // Light fixture
      ctx.fillStyle = busStopColors.light
      ctx.beginPath()
      ctx.arc(lightX, lightY, 4, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()

      // Draw sitting human figure (silhouette)
      const humanX = shelterX + 30 // Sitting position
      const humanY = shelterY + shelterHeight - 25 // Sitting on bench

      // Draw figure as a simple silhouette with slight variations for more natural pose
      ctx.fillStyle = figureColor

      // Head
      ctx.beginPath()
      ctx.arc(humanX, humanY - 20, 7, 0, Math.PI * 2)
      ctx.fill()

      // Body with slight slouch for more natural pose
      ctx.beginPath()
      ctx.moveTo(humanX, humanY - 13)
      ctx.quadraticCurveTo(humanX - 2, humanY - 9, humanX - 3, humanY - 5)

      if (isFemale) {
        // Female figure with slight curve
        ctx.lineTo(humanX - 8, humanY)
        ctx.lineTo(humanX + 3, humanY)
        ctx.lineTo(humanX + 1, humanY - 5)
      } else {
        // Male figure with different posture
        ctx.lineTo(humanX - 5, humanY)
        ctx.lineTo(humanX + 5, humanY)
        ctx.lineTo(humanX + 2, humanY - 5)
      }

      ctx.closePath()
      ctx.fill()

      // Add details to figure
      if (isFemale) {
        // Female hair/ponytail
        ctx.beginPath()
        ctx.moveTo(humanX + 5, humanY - 20)
        ctx.quadraticCurveTo(humanX + 10, humanY - 18, humanX + 8, humanY - 12)
        ctx.quadraticCurveTo(humanX + 6, humanY - 15, humanX + 5, humanY - 17)
        ctx.fill()
      } else {
        // Male slouched shoulders
        ctx.beginPath()
        ctx.moveTo(humanX - 3, humanY - 10)
        ctx.lineTo(humanX - 8, humanY - 8)
        ctx.stroke()

        ctx.beginPath()
        ctx.moveTo(humanX + 3, humanY - 10)
        ctx.lineTo(humanX + 7, humanY - 8)
        ctx.stroke()
      }

      // Add glow effect around the bus stop for night ambiance
      const glowGradient = ctx.createRadialGradient(
        x,
        shelterY + shelterHeight / 2,
        0,
        x,
        shelterY + shelterHeight / 2,
        shelterWidth * 1.2,
      )
      glowGradient.addColorStop(0, "rgba(229, 184, 122, 0.2)")
      glowGradient.addColorStop(0.5, "rgba(229, 184, 122, 0.1)")
      glowGradient.addColorStop(1, "rgba(229, 184, 122, 0)")

      ctx.fillStyle = glowGradient
      ctx.beginPath()
      ctx.arc(x, shelterY + shelterHeight / 2, shelterWidth * 1.2, 0, Math.PI * 2)
      ctx.fill()
    }

    // Draw the entire scene
    const drawScene = () => {
      // Get current colors
      const currentColors = colors[timeOfDay]

      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw sky gradient with more natural variation
      const skyGradient = ctx.createLinearGradient(0, 0, 0, canvas.height * 0.7)
      skyGradient.addColorStop(0, currentColors.skyTop)
      skyGradient.addColorStop(0.3, adjustColor(currentColors.skyTop, 3))
      skyGradient.addColorStop(0.7, currentColors.skyBottom)
      skyGradient.addColorStop(1, adjustColor(currentColors.skyBottom, 3))
      ctx.fillStyle = skyGradient
      ctx.fillRect(0, 0, canvas.width, canvas.height * 0.7)

      // Draw buildings with windows
      drawBuildings(ctx, currentColors.buildings, currentColors.windows)

      // Draw ground with gradient and texture
      const groundGradient = ctx.createLinearGradient(0, canvas.height * 0.7, 0, canvas.height)
      groundGradient.addColorStop(0, currentColors.ground)
      groundGradient.addColorStop(0.7, adjustColor(currentColors.ground, -3))
      groundGradient.addColorStop(1, adjustColor(currentColors.ground, -8))
      ctx.fillStyle = groundGradient
      ctx.fillRect(0, canvas.height * 0.7, canvas.width, canvas.height * 0.3)

      // Add ground texture
      ctx.globalAlpha = 0.05
      for (let i = 0; i < canvas.width; i += 20) {
        for (let j = 0; j < canvas.height * 0.3; j += 20) {
          if (Math.random() > 0.7) {
            ctx.fillStyle = Math.random() > 0.5 ? "#000000" : "#FFFFFF"
            ctx.beginPath()
            ctx.arc(
              i + Math.random() * 20,
              canvas.height * 0.7 + j + Math.random() * 20,
              Math.random() * 2 + 0.5,
              0,
              Math.PI * 2,
            )
            ctx.fill()
          }
        }
      }
      ctx.globalAlpha = 1.0

      // Draw trees
      drawTrees(ctx, currentColors.trees)

      // Draw road
      drawRoad(ctx, currentColors.road, currentColors.roadLines)

      // Draw two bus stops with sitting figures
      drawBusStop(ctx, currentColors.busStop, currentColors.figure, canvas.width * 0.3, false) // Male figure
      drawBusStop(ctx, currentColors.busStop, currentColors.figure, canvas.width * 0.7, true) // Female figure
    }

    // Define resizeCanvas after drawScene is defined
    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      drawScene()
    }

    // Initial setup
    resizeCanvas()
    window.addEventListener("resize", resizeCanvas)

    // Update previous time of day when it changes
    if (transitionProgress === 0) {
      prevTimeOfDayRef.current = timeOfDay
    }

    // Cleanup
    return () => {
      window.removeEventListener("resize", resizeCanvas)
    }
  }, [timeOfDay, weather, transitionProgress])

  return <canvas ref={canvasRef} className="absolute inset-0 z-0" />
}
