"use client"

import { useEffect, useRef } from "react"

interface ScrollingCityscapeProps {
  timeOfDay: "day" | "night"
}

export function ScrollingCityscape({ timeOfDay }: ScrollingCityscapeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Colors based on time of day
    const colors = {
      sky: timeOfDay === "day" ? "#6b9ac4" : "#1a2b3c",
      buildings: [
        timeOfDay === "day" ? "#d9d9d9" : "#3a3a3a",
        timeOfDay === "day" ? "#e6e6e6" : "#4a4a4a",
        timeOfDay === "day" ? "#f2f2f2" : "#5a5a5a",
        timeOfDay === "day" ? "#cccccc" : "#2a2a2a",
        timeOfDay === "day" ? "#d1c9b7" : "#3a3530",
      ],
      ground: timeOfDay === "day" ? "#4a5568" : "#1a202c",
      road: timeOfDay === "day" ? "#333333" : "#111111",
      roadLines: timeOfDay === "day" ? "#ffffff" : "#aaaaaa",
      clouds: timeOfDay === "day" ? "#ffffff" : "#aaaaaa",
      trees: timeOfDay === "day" ? "#4caf50" : "#2e7d32",
    }

    // World properties
    const world = {
      width: canvas.width * 3, // Make the world wider than the screen
    }

    // Camera properties
    const camera = {
      x: 0,
      width: canvas.width,
      height: canvas.height,
      speed: 0.6, // Match the human's speed
    }

    // Cloud properties
    const clouds: {
      x: number
      y: number
      radius: number
      speed: number
    }[] = []

    // Building properties
    const buildings: {
      x: number
      width: number
      height: number
      colorIndex: number
    }[] = []

    // Tree properties
    const trees: {
      x: number
      size: number
    }[] = []

    // Define all creation functions before they're called
    // Create clouds
    const createClouds = () => {
      clouds.length = 0 // Clear existing clouds
      const cloudCount = Math.floor(world.width / 300) + 2

      for (let i = 0; i < cloudCount; i++) {
        clouds.push({
          x: Math.random() * world.width,
          y: 50 + Math.random() * 100,
          radius: 30 + Math.random() * 40,
          speed: 0.1 + Math.random() * 0.2,
        })
      }
    }

    // Create buildings
    const createBuildings = () => {
      buildings.length = 0 // Clear existing buildings
      const buildingCount = Math.floor(world.width / 40) + 5
      const maxHeight = canvas.height * 0.5
      const minHeight = canvas.height * 0.2

      let x = 0
      while (x < world.width) {
        const width = 30 + Math.random() * 70
        buildings.push({
          x,
          width,
          height: minHeight + Math.random() * (maxHeight - minHeight),
          colorIndex: Math.floor(Math.random() * colors.buildings.length),
        })
        x += width - 5 // Slight overlap
      }
    }

    // Create trees
    const createTrees = () => {
      trees.length = 0 // Clear existing trees
      const treeCount = Math.floor(world.width / 250) + 2
      const groundY = canvas.height * 0.7

      for (let i = 0; i < treeCount; i++) {
        trees.push({
          x: (world.width / treeCount) * i + Math.random() * 100,
          size: 20 + Math.random() * 15,
        })
      }
    }

    // Now define resizeCanvas after all the functions it calls are defined
    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight

      // Adjust world size based on screen width
      world.width = Math.max(canvas.width * 3, 3000) // Ensure minimum world size

      // Recreate elements when canvas size changes
      createBuildings()
      createClouds()
      createTrees()
    }

    // Initial setup
    resizeCanvas()
    window.addEventListener("resize", resizeCanvas)

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Update camera position
      camera.x += camera.speed

      // Loop camera when it reaches the end of the world
      if (camera.x > world.width - canvas.width) {
        camera.x = 0
      }

      // Draw sky
      ctx.fillStyle = colors.sky
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Draw buildings
      for (const building of buildings) {
        // Only draw if in view
        if (building.x + building.width > camera.x && building.x < camera.x + canvas.width) {
          const screenX = building.x - camera.x

          ctx.fillStyle = colors.buildings[building.colorIndex]
          ctx.fillRect(screenX, canvas.height - building.height - canvas.height * 0.3, building.width, building.height)

          // Draw windows
          if (timeOfDay === "night") {
            ctx.fillStyle = "rgba(255, 255, 200, 0.5)"
            const windowSize = 5
            const windowSpacing = 10
            const windowsPerRow = Math.floor(building.width / windowSpacing) - 1
            const windowsPerColumn = Math.floor(building.height / windowSpacing) - 1

            for (let row = 1; row <= windowsPerColumn; row++) {
              for (let col = 1; col <= windowsPerRow; col++) {
                // Only draw some windows (random pattern)
                if (Math.random() > 0.6) {
                  ctx.fillRect(
                    screenX + col * windowSpacing,
                    canvas.height - building.height - canvas.height * 0.3 + row * windowSpacing,
                    windowSize,
                    windowSize,
                  )
                }
              }
            }
          }
        }
      }

      // Draw ground
      ctx.fillStyle = colors.ground
      ctx.fillRect(0, canvas.height * 0.7, canvas.width, canvas.height * 0.3)

      // Draw road
      const roadY = canvas.height * 0.7
      const roadHeight = 20
      ctx.fillStyle = colors.road
      ctx.fillRect(0, roadY - roadHeight / 2, canvas.width, roadHeight)

      // Draw road lines
      ctx.strokeStyle = colors.roadLines
      ctx.lineWidth = 2
      ctx.setLineDash([20, 20])
      ctx.beginPath()
      ctx.moveTo(0, roadY)
      ctx.lineTo(canvas.width, roadY)
      ctx.stroke()
      ctx.setLineDash([])

      // Draw clouds
      for (const cloud of clouds) {
        // Calculate screen position
        const screenX = cloud.x - camera.x

        // Only draw if in view
        if (screenX + cloud.radius * 2 > 0 && screenX - cloud.radius * 2 < canvas.width) {
          // Draw cloud (group of circles)
          ctx.fillStyle = colors.clouds
          ctx.beginPath()
          ctx.arc(screenX, cloud.y, cloud.radius, 0, Math.PI * 2)
          ctx.fill()
          ctx.beginPath()
          ctx.arc(screenX + cloud.radius * 0.8, cloud.y - cloud.radius * 0.2, cloud.radius * 0.6, 0, Math.PI * 2)
          ctx.fill()
          ctx.beginPath()
          ctx.arc(screenX - cloud.radius * 0.8, cloud.y - cloud.radius * 0.1, cloud.radius * 0.7, 0, Math.PI * 2)
          ctx.fill()
        }

        // Move cloud
        cloud.x += cloud.speed
        if (cloud.x - cloud.radius * 2 > world.width) {
          cloud.x = -cloud.radius * 2
        }
      }

      // Draw trees
      for (const tree of trees) {
        // Calculate screen position
        const screenX = tree.x - camera.x

        // Only draw if in view
        if (screenX + tree.size > 0 && screenX - tree.size < canvas.width) {
          // Draw trunk
          ctx.fillStyle = "#8B4513"
          ctx.fillRect(screenX - tree.size / 8, canvas.height * 0.7 - tree.size * 1.5, tree.size / 4, tree.size * 1.5)

          // Draw foliage (circle)
          ctx.fillStyle = colors.trees
          ctx.beginPath()
          ctx.arc(screenX, canvas.height * 0.7 - tree.size * 1.5 - tree.size, tree.size, 0, Math.PI * 2)
          ctx.fill()

          // Draw highlight on tree
          ctx.fillStyle = timeOfDay === "day" ? "rgba(144, 238, 144, 0.5)" : "rgba(46, 125, 50, 0.5)"
          ctx.beginPath()
          ctx.arc(
            screenX - tree.size * 0.3,
            canvas.height * 0.7 - tree.size * 1.5 - tree.size - tree.size * 0.3,
            tree.size * 0.5,
            0,
            Math.PI * 2,
          )
          ctx.fill()
        }
      }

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
