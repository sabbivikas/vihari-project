"use client"

import type React from "react"
import { useEffect, useRef, useState } from "react"

export function MultiCarTrain() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [dialogueVisible, setDialogueVisible] = useState<{ [key: string]: boolean }>({})
  const [dialogueText, setDialogueText] = useState<{ [key: string]: string }>({})
  const [dimensions, setDimensions] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 0,
    height: typeof window !== "undefined" ? window.innerHeight : 0,
  })

  // Dialogue timeouts and typing refs
  const timeoutRefs = useRef<{ [key: string]: NodeJS.Timeout | null }>({})
  const typingRefs = useRef<{ [key: string]: NodeJS.Timeout | null }>({})

  // Enhanced passenger dialogues with unique messages for each passenger
  const passengerDialogues = {
    dining: [
      "The wine here pairs perfectly with these mountain views.",
      "I've been traveling for days, but this meal makes it worthwhile.",
      "The chef told me we're passing through the most scenic route tonight.",
    ],
    observation: [
      "Look at those stars! You can't see them like this in the city.",
      "I've been sketching the landscape - every mile brings new inspiration.",
      "This observation car was worth the extra fare, don't you think?",
      "I heard we'll see the northern lights if we're lucky tonight.",
    ],
    sleeper: [
      "The gentle rocking helps me forget all my worries back home.",
      "I'm dreaming of the new life waiting for me at journey's end.",
    ],
    passenger: [
      "I left everything behind to chase this dream of mine.",
      "Every mile takes me closer to a fresh start.",
      "The rhythm of the rails is like a lullaby to my soul.",
      "I wonder what stories the other passengers carry with them.",
    ],
  }

  // Enhanced canvas sizing with proper fullscreen support
  const resizeCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const container = canvas.parentElement
    if (!container) return

    // Get container dimensions
    const containerRect = container.getBoundingClientRect()
    const containerWidth = containerRect.width
    const containerHeight = containerRect.height

    // Check if we're in fullscreen
    const isFullscreen = !!(
      document.fullscreenElement ||
      (document as any).webkitFullscreenElement ||
      (document as any).mozFullScreenElement ||
      (document as any).msFullscreenElement
    )

    // Use appropriate dimensions
    const targetWidth = isFullscreen ? screen.width : containerWidth || window.innerWidth
    const targetHeight = isFullscreen ? screen.height : containerHeight || window.innerHeight

    // Update dimensions state for click detection
    setDimensions({ width: targetWidth, height: targetHeight })

    // Set canvas size with device pixel ratio for crisp rendering
    const dpr = window.devicePixelRatio || 1

    // Set the actual size in memory (scaled for high DPI)
    canvas.width = targetWidth * dpr
    canvas.height = targetHeight * dpr

    // Scale the canvas back down using CSS
    canvas.style.width = `${targetWidth}px`
    canvas.style.height = `${targetHeight}px`

    // Scale the drawing context so everything draws at the correct size
    const ctx = canvas.getContext("2d")
    if (ctx) {
      ctx.scale(dpr, dpr)
    }

    // Store logical dimensions for calculations
    canvas.dataset.logicalWidth = targetWidth.toString()
    canvas.dataset.logicalHeight = targetHeight.toString()
  }

  // Realistic train physics with responsive scaling
  const trainPhysics = {
    position: 0,
    velocity: 0,
    acceleration: 0.015,
    maxSpeed: 2.8,
    minSpeed: 1.2,
    deceleration: 0.008,
    wheelRotation: 0,
    sway: 0,
    bounce: 0,
    steamIntensity: 0.3,
  }

  // Advanced wind simulation system
  const windSystem = {
    baseDirection: -1,
    currentDirection: -1,
    baseStrength: 3,
    currentStrength: 3,
    gustiness: 0,
    turbulence: 0,
    lastUpdate: Date.now(),
    updateInterval: 100,
  }

  // Dynamic smoke particle system
  const smokeParticles: Array<{
    x: number
    y: number
    vx: number
    vy: number
    size: number
    opacity: number
    life: number
    maxLife: number
    density: number
    turbulenceX: number
    turbulenceY: number
    windResistance: number
    dissipationRate: number
  }> = []

  // Update train position based on screen size
  const updateTrainPosition = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const { width } = getCanvasDimensions(canvas)
    trainPhysics.position = width * 0.08
  }

  // Extended train configuration
  const trainCars = [
    { type: "locomotive", length: 140, height: 55, color: "#1a252f" },
    { type: "passenger", length: 120, height: 50, color: "#2c3e50" },
    { type: "passenger", length: 120, height: 50, color: "#34495e" },
    { type: "passenger", length: 120, height: 50, color: "#2c3e50" },
    { type: "dining", length: 130, height: 52, color: "#8b4513" },
    { type: "passenger", length: 120, height: 50, color: "#34495e" },
    { type: "passenger", length: 120, height: 50, color: "#2c3e50" },
    { type: "passenger", length: 120, height: 50, color: "#34495e" },
    { type: "sleeper", length: 125, height: 51, color: "#4a4a4a" },
    { type: "passenger", length: 120, height: 50, color: "#2c3e50" },
    { type: "passenger", length: 120, height: 50, color: "#34495e" },
    { type: "observation", length: 125, height: 53, color: "#2f4f4f" },
  ]

  // Realistic acceleration phases
  let currentPhase = 0
  let phaseTimer = 0
  const phaseDurations = [15000, 25000, 10000]

  // Performance optimization
  let frameCount = 0
  const PERFORMANCE_INTERVAL = 1

  // Update wind system with realistic patterns
  const updateWindSystem = () => {
    const now = Date.now()
    if (now - windSystem.lastUpdate < windSystem.updateInterval) return

    windSystem.lastUpdate = now

    const timeScale = now * 0.0001
    const gustPattern = Math.sin(timeScale * 2.3) * Math.cos(timeScale * 1.7)
    const directionShift = Math.sin(timeScale * 0.8) * 0.3

    windSystem.gustiness = 0.5 + gustPattern * 0.4
    windSystem.currentStrength = windSystem.baseStrength * windSystem.gustiness
    windSystem.currentDirection = windSystem.baseDirection + directionShift
    windSystem.turbulence = Math.sin(timeScale * 3.1) * Math.cos(timeScale * 2.7) * 0.3
  }

  // Create realistic smoke particles
  const createSmokeParticle = (x: number, y: number, intensity: number, trainVelocity: number) => {
    if (smokeParticles.length > 35) return

    const particle = {
      x: x + (Math.random() - 0.5) * 6,
      y: y + (Math.random() - 0.5) * 3,
      vx: (Math.random() - 0.5) * 1.5 - trainVelocity * 0.3,
      vy: -Math.random() * 1.5 - 0.5,
      size: 2 + Math.random() * 3,
      opacity: intensity * (0.3 + Math.random() * 0.2),
      life: 0,
      maxLife: 120 + Math.random() * 80,
      density: 0.6 + Math.random() * 0.4,
      turbulenceX: (Math.random() - 0.5) * 0.02,
      turbulenceY: (Math.random() - 0.5) * 0.01,
      windResistance: 0.8 + Math.random() * 0.4,
      dissipationRate: 0.008 + Math.random() * 0.004,
    }

    smokeParticles.push(particle)
  }

  // Update smoke particles with advanced physics
  const updateSmokeParticles = () => {
    for (let i = smokeParticles.length - 1; i >= 0; i--) {
      const particle = smokeParticles[i]
      particle.life++

      const ageRatio = particle.life / particle.maxLife
      const youthFactor = 1 - ageRatio

      const windInfluence = 0.3 + ageRatio * 0.7
      const windForceX =
        windSystem.currentDirection * windSystem.currentStrength * windInfluence * particle.windResistance
      const windForceY = windSystem.turbulence * windInfluence * 0.5

      particle.vx += windForceX * 0.015
      particle.vy += windForceY * 0.012

      particle.vx += particle.turbulenceX * (1 + ageRatio * 2)
      particle.vy += particle.turbulenceY * (1 + ageRatio * 1.5)

      particle.vy -= 0.008 * youthFactor
      particle.vx *= 0.998
      particle.vy *= 0.999

      particle.x += particle.vx
      particle.y += particle.vy

      particle.size += 0.03 * (1 + ageRatio)
      particle.opacity -= particle.dissipationRate * (0.5 + ageRatio * 1.5)
      particle.density *= 0.9995

      if (Math.random() < 0.1) {
        particle.turbulenceX += (Math.random() - 0.5) * 0.005
        particle.turbulenceY += (Math.random() - 0.5) * 0.003
      }

      if (particle.life >= particle.maxLife || particle.opacity <= 0.01 || particle.size > 25) {
        smokeParticles.splice(i, 1)
      }
    }
  }

  const animate = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const { width, height } = getCanvasDimensions(canvas)
    frameCount++

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.clearRect(0, 0, width, height)

    updateWindSystem()

    if (frameCount % PERFORMANCE_INTERVAL === 0) {
      phaseTimer += 16 * PERFORMANCE_INTERVAL

      switch (currentPhase) {
        case 0:
          if (trainPhysics.velocity < trainPhysics.maxSpeed) {
            trainPhysics.velocity += trainPhysics.acceleration
            trainPhysics.steamIntensity = Math.min(1, trainPhysics.steamIntensity + 0.008)
          }
          if (phaseTimer > phaseDurations[0]) {
            currentPhase = 1
            phaseTimer = 0
          }
          break

        case 1:
          const cruiseVariation = Math.sin(Date.now() * 0.0008) * 0.15
          trainPhysics.velocity = trainPhysics.maxSpeed * (0.95 + cruiseVariation)
          trainPhysics.steamIntensity = 0.6 + Math.sin(Date.now() * 0.001) * 0.2
          if (phaseTimer > phaseDurations[1]) {
            currentPhase = 2
            phaseTimer = 0
          }
          break

        case 2:
          if (trainPhysics.velocity > trainPhysics.minSpeed) {
            trainPhysics.velocity -= trainPhysics.deceleration
            trainPhysics.steamIntensity = Math.max(0.2, trainPhysics.steamIntensity - 0.004)
          }
          if (phaseTimer > phaseDurations[2]) {
            currentPhase = 0
            phaseTimer = 0
          }
          break
      }

      trainPhysics.wheelRotation += trainPhysics.velocity * 0.25
      trainPhysics.sway = Math.sin(Date.now() * 0.01) * (trainPhysics.velocity * 0.4)
      trainPhysics.bounce = Math.sin(Date.now() * 0.015) * (trainPhysics.velocity * 0.2)
    }

    const baseY = height * 0.78 + trainPhysics.bounce
    const baseX = trainPhysics.position + trainPhysics.sway

    if (frameCount % 4 === 0) {
      const emissionVariation = Math.sin(Date.now() * 0.005) * 0.3 + 0.7
      if (Math.random() < emissionVariation) {
        createSmokeParticle(baseX + 36, baseY - 75, trainPhysics.steamIntensity, trainPhysics.velocity)
      }
    }

    updateSmokeParticles()
    drawAdvancedSmoke(ctx, canvas)

    let carX = baseX
    trainCars.forEach((car, index) => {
      drawTrainCar(ctx, car, carX, baseY, index, trainPhysics.wheelRotation)
      carX += car.length + 8
    })

    for (let i = 0; i < trainCars.length - 1; i++) {
      const car1End = baseX + trainCars.slice(0, i + 1).reduce((sum, car) => sum + car.length + 8, 0) - 8
      const car2Start = car1End + 8
      drawCoupling(ctx, car1End, car2Start, baseY + 25)
    }

    requestAnimationFrame(animate)
  }

  // Advanced smoke rendering
  const drawAdvancedSmoke = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    const sortedParticles = [...smokeParticles].sort((a, b) => b.life - a.life)

    for (const particle of sortedParticles) {
      const ageRatio = particle.life / particle.maxLife

      const baseGray = 160 + ageRatio * 30
      const colorVariation = Math.sin(particle.life * 0.1) * 10
      const r = Math.max(120, Math.min(200, baseGray + colorVariation))
      const g = Math.max(125, Math.min(205, baseGray + colorVariation + 5))
      const b = Math.max(135, Math.min(215, baseGray + colorVariation + 15))

      const baseOpacity = particle.opacity * particle.density
      const opacityVariation = Math.sin(particle.life * 0.15) * 0.1
      const finalOpacity = Math.max(0, baseOpacity + opacityVariation)

      if (finalOpacity < 0.01) continue

      const sizeVariation = Math.sin(particle.life * 0.12) * 0.5
      const finalSize = particle.size + sizeVariation

      const smoothX = particle.x + Math.sin(particle.life * 0.05) * 0.5
      const smoothY = particle.y + Math.cos(particle.life * 0.04) * 0.3

      const gradient = ctx.createRadialGradient(
        smoothX,
        smoothY,
        0,
        smoothX + Math.sin(particle.life * 0.08) * 2,
        smoothY + Math.cos(particle.life * 0.06) * 2,
        finalSize * 2.5,
      )

      gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${finalOpacity * 0.8})`)
      gradient.addColorStop(0.3, `rgba(${r - 10}, ${g - 8}, ${b - 5}, ${finalOpacity * 0.6})`)
      gradient.addColorStop(0.6, `rgba(${r - 20}, ${g - 15}, ${b - 10}, ${finalOpacity * 0.3})`)
      gradient.addColorStop(0.85, `rgba(${r - 30}, ${g - 25}, ${b - 15}, ${finalOpacity * 0.1})`)
      gradient.addColorStop(1, `rgba(${r - 40}, ${g - 35}, ${b - 20}, 0)`)

      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(smoothX, smoothY, finalSize * 2.5, 0, Math.PI * 2)
      ctx.fill()

      if (particle.density > 0.7) {
        const denseSize = finalSize * 1.2
        const denseOpacity = finalOpacity * 0.4

        ctx.fillStyle = `rgba(${r - 15}, ${g - 12}, ${b - 8}, ${denseOpacity})`
        ctx.beginPath()
        ctx.arc(
          smoothX + Math.sin(particle.life * 0.1) * 1,
          smoothY + Math.cos(particle.life * 0.08) * 1,
          denseSize,
          0,
          Math.PI * 2,
        )
        ctx.fill()
      }

      if (ageRatio > 0.4 && Math.random() < 0.3) {
        const wispX = smoothX + Math.sin(particle.life * 0.2) * 8
        const wispY = smoothY + Math.cos(particle.life * 0.15) * 6
        const wispSize = finalSize * 0.4
        const wispOpacity = finalOpacity * 0.3

        ctx.fillStyle = `rgba(${r + 10}, ${g + 8}, ${b + 5}, ${wispOpacity})`
        ctx.beginPath()
        ctx.arc(wispX, wispY, wispSize, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }

  // Draw human silhouettes inside train compartments
  const drawPassengerSilhouettes = (
    ctx: CanvasRenderingContext2D,
    carX: number,
    carY: number,
    carLength: number,
    carHeight: number,
    carType: string,
    carIndex: number,
  ) => {
    let passengerCount = 0
    let seatSpacing = 0

    switch (carType) {
      case "dining":
        passengerCount = 3
        seatSpacing = carLength / 4
        break
      case "observation":
        passengerCount = 4
        seatSpacing = carLength / 5
        break
      case "sleeper":
        passengerCount = 2
        seatSpacing = carLength / 3
        break
      default:
        passengerCount = 4
        seatSpacing = carLength / 5
        break
    }

    for (let i = 0; i < passengerCount; i++) {
      const passengerX = carX + seatSpacing * (i + 1)
      const passengerY = carY - carHeight + 15

      const seatVariation = Math.sin(Date.now() * 0.001 + i) * 2
      const finalX = passengerX + seatVariation

      const passengerType = i % 4
      const passengerId = `car-${carIndex}-passenger-${i}`

      drawPassengerSilhouette(ctx, finalX, passengerY, passengerType, carType, passengerId)
    }
  }

  // Draw individual passenger silhouette
  const drawPassengerSilhouette = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    type: number,
    carType: string,
    passengerId: string,
  ) => {
    const silhouetteColor = "rgba(20, 25, 35, 0.8)"
    ctx.fillStyle = silhouetteColor

    switch (type) {
      case 0:
        ctx.beginPath()
        ctx.arc(x, y + 5, 4, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillRect(x - 3, y + 8, 6, 12)
        ctx.fillRect(x - 5, y + 10, 3, 8)
        ctx.fillRect(x + 2, y + 10, 3, 8)
        ctx.fillStyle = "rgba(40, 45, 55, 0.6)"
        ctx.fillRect(x - 2, y + 12, 4, 6)
        break

      case 1:
        ctx.save()
        ctx.translate(x - 2, y + 5)
        ctx.rotate(-0.3)
        ctx.beginPath()
        ctx.arc(0, 0, 4, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
        ctx.fillRect(x - 4, y + 8, 6, 12)
        ctx.fillRect(x - 6, y + 12, 3, 6)
        ctx.fillRect(x + 1, y + 14, 3, 6)
        break

      case 2:
        ctx.beginPath()
        ctx.arc(x + 1, y + 5, 4, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillRect(x - 2, y + 8, 6, 12)
        ctx.fillRect(x + 3, y + 10, 4, 6)
        ctx.fillRect(x - 4, y + 12, 3, 8)
        break

      case 3:
        ctx.save()
        ctx.translate(x, y + 3)
        ctx.rotate(0.2)
        ctx.beginPath()
        ctx.arc(0, 0, 4, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
        ctx.fillRect(x - 3, y + 8, 6, 12)
        ctx.fillRect(x - 5, y + 14, 3, 6)
        ctx.fillRect(x + 2, y + 14, 3, 6)
        break
    }

    const breathingOffset = Math.sin(Date.now() * 0.003 + x * 0.01) * 0.5
    ctx.globalAlpha = 0.1
    ctx.fillStyle = silhouetteColor
    ctx.fillRect(x - 3, y + 8 + breathingOffset, 6, 12)
    ctx.globalAlpha = 1
  }

  // Enhanced train car drawing
  const drawTrainCar = (
    ctx: CanvasRenderingContext2D,
    car: { type: string; length: number; height: number; color: string },
    x: number,
    y: number,
    index: number,
    wheelRotation: number,
  ) => {
    const bodyGradient = ctx.createLinearGradient(x, y - car.height, x, y)
    bodyGradient.addColorStop(0, lightenColor(car.color, 15))
    bodyGradient.addColorStop(0.3, car.color)
    bodyGradient.addColorStop(0.8, car.color)
    bodyGradient.addColorStop(1, darkenColor(car.color, 20))

    ctx.fillStyle = bodyGradient
    ctx.fillRect(x, y - car.height, car.length, car.height)

    ctx.fillStyle = darkenColor(car.color, 30)
    ctx.fillRect(x - 3, y - car.height - 6, car.length + 6, 10)

    switch (car.type) {
      case "locomotive":
        drawLocomotive(ctx, x, y, car, wheelRotation)
        break
      case "dining":
        drawDiningCar(ctx, x, y, car, wheelRotation)
        break
      case "observation":
        drawObservationCar(ctx, x, y, car, wheelRotation)
        break
      case "sleeper":
        drawSleeperCar(ctx, x, y, car, wheelRotation)
        break
      default:
        drawPassengerCar(ctx, x, y, car, wheelRotation)
    }

    if (car.type !== "locomotive") {
      drawPassengerSilhouettes(ctx, x, y, car.length, car.height, car.type, index)
    }
  }

  // Locomotive-specific details
  const drawLocomotive = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    car: { length: number; height: number; color: string },
    wheelRotation: number,
  ) => {
    ctx.fillStyle = "#1a1a1a"
    ctx.fillRect(x + 30, y - car.height - 25, 12, 22)

    ctx.fillStyle = "#333"
    ctx.fillRect(x + 28, y - car.height - 28, 16, 6)

    ctx.fillStyle = "#2c3e50"
    ctx.beginPath()
    ctx.moveTo(x, y - 15)
    ctx.lineTo(x - 20, y - 8)
    ctx.lineTo(x - 20, y)
    ctx.lineTo(x, y)
    ctx.closePath()
    ctx.fill()

    const headlightGradient = ctx.createRadialGradient(x - 12, y - 25, 0, x - 12, y - 25, 150)
    headlightGradient.addColorStop(0, "rgba(255, 255, 200, 0.4)")
    headlightGradient.addColorStop(0.3, "rgba(255, 255, 200, 0.2)")
    headlightGradient.addColorStop(1, "rgba(255, 255, 200, 0)")

    ctx.fillStyle = headlightGradient
    ctx.beginPath()
    ctx.arc(x - 12, y - 25, 150, -Math.PI / 6, Math.PI / 6)
    ctx.fill()

    ctx.fillStyle = "#f1c40f"
    ctx.beginPath()
    ctx.arc(x - 8, y - 25, 8, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = "#f39c12"
    ctx.fillRect(x + car.length - 55, y - car.height + 10, 18, 25)
    ctx.fillRect(x + car.length - 30, y - car.height + 10, 18, 25)

    ctx.shadowColor = "#f39c12"
    ctx.shadowBlur = 12
    ctx.fillStyle = "rgba(243, 156, 18, 0.3)"
    ctx.fillRect(x + car.length - 55, y - car.height + 10, 18, 25)
    ctx.fillRect(x + car.length - 30, y - car.height + 10, 18, 25)
    ctx.shadowBlur = 0

    ctx.fillStyle = "rgba(20, 25, 35, 0.9)"
    ctx.beginPath()
    ctx.arc(x + car.length - 45, y - car.height + 20, 3, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillRect(x + car.length - 48, y - car.height + 23, 6, 10)
    ctx.fillRect(x + car.length - 50, y - car.height + 25, 4, 6)

    const driveWheelPositions = [x + 25, x + 55, x + car.length - 45]
    driveWheelPositions.forEach((wheelX) => {
      drawWheel(ctx, wheelX, y + 12, wheelRotation, 16, true)
    })
  }

  // Dining car
  const drawDiningCar = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    car: { length: number; height: number; color: string },
    wheelRotation: number,
  ) => {
    const windowCount = Math.floor(car.length / 30)
    for (let i = 1; i < windowCount; i++) {
      const windowX = x + i * 30 - 10
      const windowY = y - car.height + 10
      const windowWidth = 20
      const windowHeight = 26

      ctx.fillStyle = "#ff8c00"
      ctx.fillRect(windowX, windowY, windowWidth, windowHeight)

      ctx.shadowColor = "#ff8c00"
      ctx.shadowBlur = 10
      ctx.fillStyle = "rgba(255, 140, 0, 0.25)"
      ctx.fillRect(windowX, windowY, windowWidth, windowHeight)
      ctx.shadowBlur = 0

      ctx.strokeStyle = darkenColor(car.color, 40)
      ctx.lineWidth = 2
      ctx.strokeRect(windowX, windowY, windowWidth, windowHeight)
    }

    ctx.strokeStyle = darkenColor(car.color, 30)
    ctx.lineWidth = 3
    ctx.strokeRect(x + 20, y - car.height + 8, 22, 35)
    ctx.strokeRect(x + car.length - 42, y - car.height + 8, 22, 35)

    const wheelPositions = [x + 30, x + car.length - 30]
    wheelPositions.forEach((wheelX) => {
      drawWheel(ctx, wheelX, y + 10, wheelRotation, 14, false)
    })
  }

  // Observation car
  const drawObservationCar = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    car: { length: number; height: number; color: string },
    wheelRotation: number,
  ) => {
    const windowX = x + 15
    const windowY = y - car.height + 8
    const windowWidth = car.length - 30
    const windowHeight = 30

    ctx.fillStyle = "#ffd700"
    ctx.fillRect(windowX, windowY, windowWidth, windowHeight)

    ctx.shadowColor = "#ffd700"
    ctx.shadowBlur = 15
    ctx.fillStyle = "rgba(255, 215, 0, 0.2)"
    ctx.fillRect(windowX, windowY, windowWidth, windowHeight)
    ctx.shadowBlur = 0

    ctx.strokeStyle = darkenColor(car.color, 40)
    ctx.lineWidth = 3
    ctx.strokeRect(windowX, windowY, windowWidth, windowHeight)

    ctx.fillStyle = darkenColor(car.color, 20)
    ctx.fillRect(x + car.length, y - 15, 15, 15)

    ctx.strokeStyle = "#666"
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(x + car.length + 2, y - 15)
    ctx.lineTo(x + car.length + 2, y - 5)
    ctx.moveTo(x + car.length + 13, y - 15)
    ctx.lineTo(x + car.length + 13, y - 5)
    ctx.stroke()

    const wheelPositions = [x + 30, x + car.length - 30]
    wheelPositions.forEach((wheelX) => {
      drawWheel(ctx, wheelX, y + 10, wheelRotation, 14, false)
    })
  }

  // Sleeper car
  const drawSleeperCar = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    car: { length: number; height: number; color: string },
    wheelRotation: number,
  ) => {
    const windowCount = Math.floor(car.length / 35)
    for (let i = 1; i < windowCount; i++) {
      const windowX = x + i * 35 - 8
      const windowY = y - car.height + 15
      const windowWidth = 12
      const windowHeight = 18

      ctx.fillStyle = "#e67e22"
      ctx.fillRect(windowX, windowY, windowWidth, windowHeight)

      ctx.shadowColor = "#e67e22"
      ctx.shadowBlur = 6
      ctx.fillStyle = "rgba(230, 126, 34, 0.15)"
      ctx.fillRect(windowX, windowY, windowWidth, windowHeight)
      ctx.shadowBlur = 0

      ctx.strokeStyle = darkenColor(car.color, 40)
      ctx.lineWidth = 2
      ctx.strokeRect(windowX, windowY, windowWidth, windowHeight)
    }

    ctx.strokeStyle = darkenColor(car.color, 30)
    ctx.lineWidth = 3
    ctx.strokeRect(x + 18, y - car.height + 8, 20, 35)
    ctx.strokeRect(x + car.length - 38, y - car.height + 8, 20, 35)

    const wheelPositions = [x + 30, x + car.length - 30]
    wheelPositions.forEach((wheelX) => {
      drawWheel(ctx, wheelX, y + 10, wheelRotation, 14, false)
    })
  }

  // Standard passenger car
  const drawPassengerCar = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    car: { length: number; height: number; color: string },
    wheelRotation: number,
  ) => {
    const windowCount = Math.floor(car.length / 25)
    for (let i = 1; i < windowCount; i++) {
      const windowX = x + i * 25 - 8
      const windowY = y - car.height + 12
      const windowWidth = 16
      const windowHeight = 22

      ctx.fillStyle = "#f39c12"
      ctx.fillRect(windowX, windowY, windowWidth, windowHeight)

      ctx.shadowColor = "#f39c12"
      ctx.shadowBlur = 8
      ctx.fillStyle = "rgba(243, 156, 18, 0.2)"
      ctx.fillRect(windowX, windowY, windowWidth, windowHeight)
      ctx.shadowBlur = 0

      ctx.strokeStyle = darkenColor(car.color, 40)
      ctx.lineWidth = 2
      ctx.strokeRect(windowX, windowY, windowWidth, windowHeight)
    }

    ctx.strokeStyle = darkenColor(car.color, 30)
    ctx.lineWidth = 3
    ctx.strokeRect(x + 15, y - car.height + 8, 20, 35)
    ctx.strokeRect(x + car.length - 35, y - car.height + 8, 20, 35)

    const wheelPositions = [x + 25, x + car.length - 25]
    wheelPositions.forEach((wheelX) => {
      drawWheel(ctx, wheelX, y + 10, wheelRotation, 14, false)
    })
  }

  // Enhanced wheel drawing
  const drawWheel = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    rotation: number,
    radius: number,
    isDriveWheel: boolean,
  ) => {
    ctx.fillStyle = "rgba(0, 0, 0, 0.4)"
    ctx.beginPath()
    ctx.arc(x + 2, y + 2, radius, 0, Math.PI * 2)
    ctx.fill()

    const wheelGradient = ctx.createRadialGradient(x - 3, y - 3, 0, x, y, radius)
    wheelGradient.addColorStop(0, "#4a4a4a")
    wheelGradient.addColorStop(0.6, "#2c2c2c")
    wheelGradient.addColorStop(1, "#1a1a1a")

    ctx.fillStyle = wheelGradient
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.fill()

    ctx.strokeStyle = "#555"
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.stroke()

    const spokeCount = isDriveWheel ? 8 : 6
    ctx.strokeStyle = "#666"
    ctx.lineWidth = isDriveWheel ? 3 : 2
    ctx.lineCap = "round"

    for (let i = 0; i < spokeCount; i++) {
      const angle = (i * Math.PI * 2) / spokeCount + rotation
      ctx.beginPath()
      ctx.moveTo(x + Math.cos(angle) * 4, y + Math.sin(angle) * 4)
      ctx.lineTo(x + Math.cos(angle) * (radius - 3), y + Math.sin(angle) * (radius - 3))
      ctx.stroke()
    }

    ctx.fillStyle = "#333"
    ctx.beginPath()
    ctx.arc(x, y, 6, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = "#555"
    ctx.beginPath()
    ctx.arc(x - 2, y - 2, 3, 0, Math.PI * 2)
    ctx.fill()
  }

  // Coupling connection
  const drawCoupling = (ctx: CanvasRenderingContext2D, x1: number, x2: number, y: number) => {
    ctx.strokeStyle = "#444"
    ctx.lineWidth = 4
    ctx.lineCap = "round"

    ctx.beginPath()
    ctx.moveTo(x1, y)
    ctx.lineTo(x2, y)
    ctx.stroke()

    ctx.fillStyle = "#333"
    ctx.beginPath()
    ctx.arc(x1, y, 3, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(x2, y, 3, 0, Math.PI * 2)
    ctx.fill()
  }

  // Color utility functions
  const lightenColor = (color: string, percent: number): string => {
    const hex = color.replace("#", "")
    const r = Math.min(255, Number.parseInt(hex.substr(0, 2), 16) + percent)
    const g = Math.min(255, Number.parseInt(hex.substr(2, 2), 16) + percent)
    const b = Math.min(255, Number.parseInt(hex.substr(4, 2), 16) + percent)
    return `rgb(${r}, ${g}, ${b})`
  }

  const darkenColor = (color: string, percent: number): string => {
    const hex = color.replace("#", "")
    const r = Math.max(0, Number.parseInt(hex.substr(0, 2), 16) - percent)
    const g = Math.max(0, Number.parseInt(hex.substr(2, 2), 16) - percent)
    const b = Math.max(0, Number.parseInt(hex.substr(4, 2), 16) - percent)
    return `rgb(${r}, ${g}, ${b})`
  }

  // Handle canvas resize during animation
  const debouncedResize = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    resizeCanvas()
    updateTrainPosition()
  }

  // Get logical canvas dimensions
  const getCanvasDimensions = (canvas: HTMLCanvasElement) => {
    const width = Number.parseInt(canvas.dataset.logicalWidth || "0") || window.innerWidth
    const height = Number.parseInt(canvas.dataset.logicalHeight || "0") || window.innerHeight
    return { width, height }
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    // Initial resize
    resizeCanvas()

    // Enhanced resize handling
    const resizeObserver = new ResizeObserver(() => {
      debouncedResize()
    })

    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement)
    }

    const events = [
      "resize",
      "orientationchange",
      "fullscreenchange",
      "webkitfullscreenchange",
      "mozfullscreenchange",
      "MSFullscreenChange",
    ]

    events.forEach((event) => {
      if (event.includes("fullscreen")) {
        document.addEventListener(event, debouncedResize)
      } else {
        window.addEventListener(event, debouncedResize)
      }
    })

    requestAnimationFrame(animate)

    return () => {
      const canvas = canvasRef.current
      if (!canvas) return

      const resizeObserver = new ResizeObserver(() => {
        debouncedResize()
      })

      resizeObserver.disconnect()

      events.forEach((event) => {
        if (event.includes("fullscreen")) {
          document.removeEventListener(event, debouncedResize)
        } else {
          window.removeEventListener(event, debouncedResize)
        }
      })

      // Clean up dialogue timeouts
      Object.values(timeoutRefs.current).forEach((timeout) => {
        if (timeout) clearTimeout(timeout)
      })
      Object.values(typingRefs.current).forEach((timeout) => {
        if (timeout) clearTimeout(timeout)
      })
    }
  }, [])

  // Typing animation function
  const animateTyping = (fullText: string, passengerId: string, onComplete: () => void) => {
    let index = 0

    const type = () => {
      if (index <= fullText.length) {
        setDialogueText((prev) => ({
          ...prev,
          [passengerId]: fullText.slice(0, index),
        }))
        index++
        typingRefs.current[passengerId] = setTimeout(type, 50)
      } else {
        onComplete()
      }
    }

    type()
  }

  // Set timeout to hide dialogue after 7 seconds
  const setHideTimeout = (passengerId: string) => {
    if (timeoutRefs.current[passengerId]) {
      clearTimeout(timeoutRefs.current[passengerId])
    }

    timeoutRefs.current[passengerId] = setTimeout(() => {
      setDialogueVisible((prev) => ({
        ...prev,
        [passengerId]: false,
      }))
      timeoutRefs.current[passengerId] = null
    }, 7000)
  }

  // Enhanced click handler with better silhouette detection
  const handleClick = (e: React.MouseEvent) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    if (!rect) return

    // Get click coordinates relative to canvas with proper scaling
    const scaleX = dimensions.width / rect.width
    const scaleY = dimensions.height / rect.height
    const x = (e.clientX - rect.left) * scaleX
    const y = (e.clientY - rect.top) * scaleY

    const roadY = dimensions.height * 0.78
    const baseX = dimensions.width * 0.08
    const hitRadius = 35 // Larger hit radius for better touch experience

    // Check each train car for passenger interactions
    let carX = baseX
    trainCars.forEach((car, carIndex) => {
      if (car.type === "locomotive") {
        carX += car.length + 8
        return
      }

      let passengerCount = 0
      let seatSpacing = 0

      switch (car.type) {
        case "dining":
          passengerCount = 3
          seatSpacing = car.length / 4
          break
        case "observation":
          passengerCount = 4
          seatSpacing = car.length / 5
          break
        case "sleeper":
          passengerCount = 2
          seatSpacing = car.length / 3
          break
        default:
          passengerCount = 4
          seatSpacing = car.length / 5
          break
      }

      for (let i = 0; i < passengerCount; i++) {
        const passengerX = carX + seatSpacing * (i + 1)
        const passengerY = roadY - car.height + 15
        const passengerId = `car-${carIndex}-passenger-${i}`

        // More precise hit detection for silhouettes
        const distance = Math.sqrt(Math.pow(x - passengerX, 2) + Math.pow(y - passengerY, 2))

        if (distance <= hitRadius) {
          console.log(`Clicked on passenger ${passengerId} in ${car.type} car`)

          // Clear all other dialogues first
          setDialogueVisible({})
          setDialogueText({})

          // Clear all timeouts
          Object.values(timeoutRefs.current).forEach((timeout) => {
            if (timeout) clearTimeout(timeout)
          })
          Object.values(typingRefs.current).forEach((timeout) => {
            if (timeout) clearTimeout(timeout)
          })

          // Show this passenger's unique dialogue
          setDialogueVisible((prev) => ({
            ...prev,
            [passengerId]: true,
          }))
          setDialogueText((prev) => ({
            ...prev,
            [passengerId]: "",
          }))

          // Get unique dialogue for this specific passenger
          const dialogues =
            passengerDialogues[car.type as keyof typeof passengerDialogues] || passengerDialogues.passenger
          const selectedDialogue = dialogues[i % dialogues.length]

          console.log(`Showing dialogue: "${selectedDialogue}"`)

          // Start typing animation
          animateTyping(selectedDialogue, passengerId, () => setHideTimeout(passengerId))
          return // Exit early once we find a match
        }
      }

      carX += car.length + 8
    })
  }

  // Convert canvas coordinates to screen coordinates
  const convertToScreenCoordinates = (canvasX: number, canvasY: number) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: canvasX, y: canvasY }

    const rect = canvas.getBoundingClientRect()
    const scaleX = rect.width / dimensions.width
    const scaleY = rect.height / dimensions.height

    return {
      x: canvasX * scaleX,
      y: canvasY * scaleY,
    }
  }

  // Calculate passenger positions for dialogue rendering with proper coordinate conversion
  const getPassengerPositions = () => {
    const positions: Array<{
      id: string
      x: number
      y: number
      carType: string
    }> = []

    const roadY = dimensions.height * 0.78
    const baseX = dimensions.width * 0.08
    let carX = baseX

    trainCars.forEach((car, carIndex) => {
      if (car.type === "locomotive") {
        carX += car.length + 8
        return
      }

      let passengerCount = 0
      let seatSpacing = 0

      switch (car.type) {
        case "dining":
          passengerCount = 3
          seatSpacing = car.length / 4
          break
        case "observation":
          passengerCount = 4
          seatSpacing = car.length / 5
          break
        case "sleeper":
          passengerCount = 2
          seatSpacing = car.length / 3
          break
        default:
          passengerCount = 4
          seatSpacing = car.length / 5
          break
      }

      for (let i = 0; i < passengerCount; i++) {
        const passengerX = carX + seatSpacing * (i + 1)
        const passengerY = roadY - car.height + 15
        const passengerId = `car-${carIndex}-passenger-${i}`

        // Convert canvas coordinates to screen coordinates
        const screenCoords = convertToScreenCoordinates(passengerX, passengerY)

        positions.push({
          id: passengerId,
          x: screenCoords.x,
          y: screenCoords.y,
          carType: car.type,
        })
      }

      carX += car.length + 8
    })

    return positions
  }

  const passengerPositions = getPassengerPositions()

  return (
    <div className="absolute inset-0 z-10">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none z-2"
        style={{
          width: "100%",
          height: "100%",
          display: "block",
        }}
      />

      {/* Interactive overlay for passenger dialogues */}
      <div
        className="absolute inset-0 z-3 cursor-pointer"
        onClick={handleClick}
        onTouchEnd={handleClick} // Add touch support
        style={{
          touchAction: "manipulation",
          WebkitTouchCallout: "none",
          WebkitUserSelect: "none",
          userSelect: "none",
        }}
      >
        {/* Render dialogue bubbles with proper positioning */}
        {passengerPositions.map((passenger) => {
          const isVisible = dialogueVisible[passenger.id]
          const text = dialogueText[passenger.id]

          if (!isVisible || !text) return null

          return (
            <div
              key={passenger.id}
              className="absolute transform -translate-x-1/2 -translate-y-full transition-opacity duration-500 pointer-events-none"
              style={{
                left: `${passenger.x}px`,
                top: `${passenger.y - 20}px`,
                opacity: isVisible ? 1 : 0,
                zIndex: 1000,
              }}
            >
              <div className="max-w-xs bg-white/95 backdrop-blur-sm text-gray-800 p-3 md:p-4 rounded-lg border border-gray-200 shadow-lg">
                <p className="font-serif text-sm md:text-lg italic tracking-wide leading-relaxed">"{text}"</p>
              </div>
              <div className="w-3 h-3 md:w-4 md:h-4 bg-white/95 rotate-45 transform translate-x-1/2 -translate-y-1/2 absolute left-1/2 -bottom-1 border-r border-b border-gray-200"></div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
