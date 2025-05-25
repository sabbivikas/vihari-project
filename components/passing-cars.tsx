"use client"

import { useEffect, useRef, useCallback } from "react"

interface PassingCarsProps {
  timeOfDay: "day" | "night"
}

export function PassingCars({ timeOfDay }: PassingCarsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationIdRef = useRef<number | null>(null)
  const spawnTimerRef = useRef<NodeJS.Timeout | null>(null)
  const carsRef = useRef<Car[]>([])
  const isInitializedRef = useRef(false)

  // Car type definition
  type Car = {
    x: number
    y: number
    width: number
    height: number
    color: string
    speed: number
    direction: "left" | "right"
    hoverOffset: number
    hoverSpeed: number
    hoverPosition: number
    engineGlowSize: number
    engineGlowOpacity: number
  }

  // Car colors - muted tones appropriate for the scene
  const carColors = [
    "#3A506B", // Navy blue
    "#5D5C61", // Dark gray
    "#557A95", // Steel blue
    "#7D4E57", // Burgundy
    "#2D4739", // Forest green
    "#7E675E", // Taupe
    "#4A4238", // Dark brown
    "#5C5552", // Charcoal
    "#4E5754", // Slate
    "#6E7DAB", // Periwinkle
  ]

  // Function to create a new flying car
  const createCar = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    // Randomly decide direction
    const direction = Math.random() > 0.5 ? "right" : "left"

    // Car dimensions
    const width = 30 + Math.random() * 20
    const height = 12 + Math.random() * 5

    // Road position (should match the road in StaticCityscape)
    const roadY = canvas.height * 0.7

    // Building and cloud heights
    const buildingTop = canvas.height * 0.2 // Top of tallest buildings
    const cloudBottom = canvas.height * 0.25 // Bottom of cloud layer

    // Flying height range - BETWEEN buildings and clouds, not through clouds
    const minFlyHeight = roadY - buildingTop // Just above buildings
    const maxFlyHeight = roadY - cloudBottom // Just below clouds

    // Flying height (random within range)
    const flyHeight = minFlyHeight + Math.random() * (maxFlyHeight - minFlyHeight)

    // Starting position
    const x = direction === "right" ? -width : canvas.width
    const y = roadY - flyHeight // Position above the road

    // Random color from our palette
    const color = carColors[Math.floor(Math.random() * carColors.length)]

    // Speed varies slightly
    const speed = 0.8 + Math.random() * 2

    // Hover animation properties
    const hoverOffset = 3 + Math.random() * 2 // Max pixels to hover up/down
    const hoverSpeed = 0.02 + Math.random() * 0.01 // Speed of hover animation
    const hoverPosition = Math.random() * Math.PI * 2 // Random start position in hover cycle

    // Engine glow properties
    const engineGlowSize = 3 + Math.random() * 2
    const engineGlowOpacity = 0.6 + Math.random() * 0.3

    // Create the car object
    const car: Car = {
      x,
      y,
      width,
      height,
      color,
      speed,
      direction,
      hoverOffset,
      hoverSpeed,
      hoverPosition,
      engineGlowSize,
      engineGlowOpacity,
    }

    // Add to cars array
    carsRef.current.push(car)
  }, [carColors])

  // Cleanup function
  const cleanup = useCallback(() => {
    // Clear animation frame
    if (animationIdRef.current) {
      cancelAnimationFrame(animationIdRef.current)
      animationIdRef.current = null
    }

    // Clear spawn timer
    if (spawnTimerRef.current) {
      clearTimeout(spawnTimerRef.current)
      spawnTimerRef.current = null
    }

    // Clear cars array
    carsRef.current = []

    // Reset initialization flag
    isInitializedRef.current = false
  }, [])

  // Schedule next car spawn
  const scheduleNextCar = useCallback(() => {
    // Clear any existing timer first
    if (spawnTimerRef.current) {
      clearTimeout(spawnTimerRef.current)
      spawnTimerRef.current = null
    }

    // Schedule next car with random delay (between 5-15 seconds)
    const nextDelay = 5000 + Math.random() * 10000
    spawnTimerRef.current = setTimeout(() => {
      createCar()
      scheduleNextCar() // Schedule the next one
    }, nextDelay)
  }, [createCar])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Cleanup any existing state first
    cleanup()

    // Set canvas to full screen
    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    resizeCanvas()
    window.addEventListener("resize", resizeCanvas)

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Update and draw cars
      for (let i = carsRef.current.length - 1; i >= 0; i--) {
        const car = carsRef.current[i]

        // Update hover animation
        car.hoverPosition += car.hoverSpeed
        const hoverY = car.y + Math.sin(car.hoverPosition) * car.hoverOffset

        // Update position based on direction
        if (car.direction === "right") {
          car.x += car.speed
        } else {
          car.x -= car.speed
        }

        // Remove cars that have gone off screen
        if (
          (car.direction === "right" && car.x > canvas.width + 50) ||
          (car.direction === "left" && car.x < -car.width - 50)
        ) {
          carsRef.current.splice(i, 1)
          continue
        }

        // Draw engine glow
        if (car.direction === "right") {
          // Engine at the back for right-moving cars
          const glowX = car.x
          const glowY = hoverY + car.height / 2

          const glow = ctx.createRadialGradient(glowX, glowY, 0, glowX, glowY, car.engineGlowSize * 3)
          glow.addColorStop(0, `rgba(100, 200, 255, ${car.engineGlowOpacity})`)
          glow.addColorStop(0.5, `rgba(100, 200, 255, ${car.engineGlowOpacity * 0.5})`)
          glow.addColorStop(1, `rgba(100, 200, 255, 0)`)

          ctx.fillStyle = glow
          ctx.beginPath()
          ctx.arc(glowX, glowY, car.engineGlowSize * 3, 0, Math.PI * 2)
          ctx.fill()
        } else {
          // Engine at the back for left-moving cars
          const glowX = car.x + car.width
          const glowY = hoverY + car.height / 2

          const glow = ctx.createRadialGradient(glowX, glowY, 0, glowX, glowY, car.engineGlowSize * 3)
          glow.addColorStop(0, `rgba(100, 200, 255, ${car.engineGlowOpacity})`)
          glow.addColorStop(0.5, `rgba(100, 200, 255, ${car.engineGlowOpacity * 0.5})`)
          glow.addColorStop(1, `rgba(100, 200, 255, 0)`)

          ctx.fillStyle = glow
          ctx.beginPath()
          ctx.arc(glowX, glowY, car.engineGlowSize * 3, 0, Math.PI * 2)
          ctx.fill()
        }

        // Main car body - more aerodynamic/futuristic shape
        ctx.fillStyle = car.color
        ctx.beginPath()

        if (car.direction === "right") {
          // Right-moving flying car shape
          ctx.moveTo(car.x, hoverY + car.height / 2)
          ctx.lineTo(car.x + car.width * 0.2, hoverY)
          ctx.lineTo(car.x + car.width * 0.8, hoverY)
          ctx.lineTo(car.x + car.width, hoverY + car.height / 2)
          ctx.lineTo(car.x + car.width * 0.8, hoverY + car.height)
          ctx.lineTo(car.x + car.width * 0.2, hoverY + car.height)
          ctx.closePath()
        } else {
          // Left-moving flying car shape
          ctx.moveTo(car.x, hoverY + car.height / 2)
          ctx.lineTo(car.x + car.width * 0.2, hoverY)
          ctx.lineTo(car.x + car.width * 0.8, hoverY)
          ctx.lineTo(car.x + car.width, hoverY + car.height / 2)
          ctx.lineTo(car.x + car.width * 0.8, hoverY + car.height)
          ctx.lineTo(car.x + car.width * 0.2, hoverY + car.height)
          ctx.closePath()
        }

        ctx.fill()

        // Car cockpit/canopy (glass dome)
        const canopyWidth = car.width * 0.5
        const canopyHeight = car.height * 0.6
        const canopyX = car.x + (car.width - canopyWidth) / 2
        const canopyY = hoverY - canopyHeight * 0.3

        // Canopy gradient for glass effect
        const canopyGradient = ctx.createLinearGradient(canopyX, canopyY, canopyX, canopyY + canopyHeight)
        canopyGradient.addColorStop(0, "rgba(180, 230, 255, 0.7)")
        canopyGradient.addColorStop(1, "rgba(100, 200, 255, 0.5)")

        ctx.fillStyle = canopyGradient
        ctx.beginPath()
        ctx.ellipse(
          canopyX + canopyWidth / 2,
          canopyY + canopyHeight / 2,
          canopyWidth / 2,
          canopyHeight / 2,
          0,
          0,
          Math.PI * 2,
        )
        ctx.fill()

        // Hover jets/stabilizers on bottom
        ctx.fillStyle = "#333"

        // Left stabilizer
        ctx.beginPath()
        ctx.roundRect(car.x + car.width * 0.2, hoverY + car.height, car.width * 0.15, car.height * 0.3, 2)
        ctx.fill()

        // Right stabilizer
        ctx.beginPath()
        ctx.roundRect(car.x + car.width * 0.65, hoverY + car.height, car.width * 0.15, car.height * 0.3, 2)
        ctx.fill()

        // Headlights and running lights
        const lightSize = 2

        if (car.direction === "right") {
          // Front lights
          ctx.fillStyle = "rgba(255, 240, 200, 0.8)"
          ctx.beginPath()
          ctx.arc(car.x + car.width - 2, hoverY + car.height / 3, lightSize, 0, Math.PI * 2)
          ctx.fill()

          // Headlight beam
          const gradient = ctx.createRadialGradient(
            car.x + car.width,
            hoverY + car.height / 3,
            0,
            car.x + car.width,
            hoverY + car.height / 3,
            50,
          )
          gradient.addColorStop(0, "rgba(255, 240, 200, 0.3)")
          gradient.addColorStop(1, "rgba(255, 240, 200, 0)")

          ctx.fillStyle = gradient
          ctx.beginPath()
          ctx.ellipse(car.x + car.width + 25, hoverY + car.height / 3, 50, 15, 0, 0, Math.PI * 2)
          ctx.fill()

          // Running lights
          ctx.fillStyle = "rgba(0, 200, 255, 0.8)"
          ctx.beginPath()
          ctx.arc(car.x + car.width * 0.2, hoverY + car.height * 0.8, lightSize, 0, Math.PI * 2)
          ctx.fill()

          ctx.beginPath()
          ctx.arc(car.x + car.width * 0.8, hoverY + car.height * 0.8, lightSize, 0, Math.PI * 2)
          ctx.fill()
        } else {
          // Front lights
          ctx.fillStyle = "rgba(255, 240, 200, 0.8)"
          ctx.beginPath()
          ctx.arc(car.x + 2, hoverY + car.height / 3, lightSize, 0, Math.PI * 2)
          ctx.fill()

          // Headlight beam
          const gradient = ctx.createRadialGradient(
            car.x,
            hoverY + car.height / 3,
            0,
            car.x,
            hoverY + car.height / 3,
            50,
          )
          gradient.addColorStop(0, "rgba(255, 240, 200, 0.3)")
          gradient.addColorStop(1, "rgba(255, 240, 200, 0)")

          ctx.fillStyle = gradient
          ctx.beginPath()
          ctx.ellipse(car.x - 25, hoverY + car.height / 3, 50, 15, 0, 0, Math.PI * 2)
          ctx.fill()

          // Running lights
          ctx.fillStyle = "rgba(0, 200, 255, 0.8)"
          ctx.beginPath()
          ctx.arc(car.x + car.width * 0.2, hoverY + car.height * 0.8, lightSize, 0, Math.PI * 2)
          ctx.fill()

          ctx.beginPath()
          ctx.arc(car.x + car.width * 0.8, hoverY + car.height * 0.8, lightSize, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // Continue animation only if component is still mounted
      if (canvasRef.current) {
        animationIdRef.current = requestAnimationFrame(animate)
      }
    }

    // Initialize only once
    if (!isInitializedRef.current) {
      isInitializedRef.current = true

      // Start animation
      animationIdRef.current = requestAnimationFrame(animate)

      // Spawn initial car after a short delay
      const initialDelay = 2000 + Math.random() * 3000
      spawnTimerRef.current = setTimeout(() => {
        createCar()
        scheduleNextCar() // Start the spawning cycle
      }, initialDelay)
    }

    // Cleanup function
    return () => {
      window.removeEventListener("resize", resizeCanvas)
      cleanup()
    }
  }, [timeOfDay, createCar, scheduleNextCar, cleanup])

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-3" />
}
