"use client"

import { useEffect, useRef } from "react"

export function EnhancedNightScenery() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Enhanced canvas sizing with proper fullscreen support
    const resizeCanvas = () => {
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

      // Set canvas size with device pixel ratio for crisp rendering
      const dpr = window.devicePixelRatio || 1

      // Set the actual size in memory (scaled for high DPI)
      canvas.width = targetWidth * dpr
      canvas.height = targetHeight * dpr

      // Scale the canvas back down using CSS
      canvas.style.width = `${targetWidth}px`
      canvas.style.height = `${targetHeight}px`

      // Scale the drawing context so everything draws at the correct size
      ctx.scale(dpr, dpr)

      // Store logical dimensions for calculations
      canvas.dataset.logicalWidth = targetWidth.toString()
      canvas.dataset.logicalHeight = targetHeight.toString()
    }

    // Initial resize
    resizeCanvas()

    // Enhanced resize handling with multiple event listeners
    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas()
    })

    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement)
    }

    // Additional event listeners for comprehensive coverage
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
        document.addEventListener(event, resizeCanvas)
      } else {
        window.addEventListener(event, resizeCanvas)
      }
    })

    // Special handling for mobile orientation changes
    window.addEventListener("orientationchange", () => {
      setTimeout(resizeCanvas, 100)
      setTimeout(resizeCanvas, 500)
    })

    // Get logical canvas dimensions
    const getCanvasDimensions = () => {
      const width = Number.parseInt(canvas.dataset.logicalWidth || "0") || window.innerWidth
      const height = Number.parseInt(canvas.dataset.logicalHeight || "0") || window.innerHeight
      return { width, height }
    }

    // Enhanced stars with proper scaling
    const stars: {
      x: number
      y: number
      size: number
      brightness: number
      twinkleSpeed: number
      twinklePhase: number
    }[] = []

    const createStars = () => {
      const { width, height } = getCanvasDimensions()
      stars.length = 0

      // Scale star count based on screen area
      const starDensity = Math.min(300, Math.floor((width * height) / 8000))

      for (let i = 0; i < starDensity; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height * 0.65,
          size: Math.random() * 3 + 0.5,
          brightness: Math.random() * 0.8 + 0.2,
          twinkleSpeed: Math.random() * 0.02 + 0.01,
          twinklePhase: Math.random() * Math.PI * 2,
        })
      }
    }

    createStars()

    // Shooting stars with proper scaling
    const shootingStars: {
      x: number
      y: number
      vx: number
      vy: number
      life: number
      maxLife: number
      trail: { x: number; y: number }[]
    }[] = []

    const createShootingStar = () => {
      const { width, height } = getCanvasDimensions()

      if (Math.random() < 0.0005 && shootingStars.length < 2) {
        shootingStars.push({
          x: Math.random() * width,
          y: Math.random() * height * 0.4,
          vx: (Math.random() - 0.5) * 8,
          vy: Math.random() * 3 + 2,
          life: 0,
          maxLife: 60 + Math.random() * 40,
          trail: [],
        })
      }
    }

    // Mountain layers with proper scaling
    const mountainLayers = [
      { heights: [], speed: 0.05, color: "#0a0a15", opacity: 0.9 },
      { heights: [], speed: 0.08, color: "#0f0f1a", opacity: 0.8 },
      { heights: [], speed: 0.12, color: "#141420", opacity: 0.7 },
    ]

    const createMountains = () => {
      const { width, height } = getCanvasDimensions()

      mountainLayers.forEach((layer, layerIndex) => {
        const baseHeight = height * (0.25 + layerIndex * 0.05)
        const variation = height * (0.12 - layerIndex * 0.02)

        layer.heights = []
        for (let x = 0; x <= width + 200; x += 15) {
          const primaryWave = Math.sin(x * 0.006 + layerIndex) * variation
          const secondaryWave = Math.sin(x * 0.015 + layerIndex * 2) * variation * 0.4
          const detailWave = Math.sin(x * 0.03 + layerIndex * 3) * variation * 0.15

          const height_val = baseHeight + primaryWave + secondaryWave + detailWave
          layer.heights.push(Math.max(height_val, height * 0.08))
        }
      })
    }

    createMountains()

    let animationOffset = 0
    let frameCount = 0
    const PERFORMANCE_UPDATE_INTERVAL = 3 // Update some effects every 3 frames for smoother performance

    const animate = () => {
      const { width, height } = getCanvasDimensions()
      frameCount++

      ctx.clearRect(0, 0, width, height)

      // Enhanced night sky gradient
      const skyGradient = ctx.createLinearGradient(0, 0, 0, height * 0.7)
      skyGradient.addColorStop(0, "#050510")
      skyGradient.addColorStop(0.3, "#0a0a1a")
      skyGradient.addColorStop(0.7, "#1a1a2e")
      skyGradient.addColorStop(1, "#2a2a3e")
      ctx.fillStyle = skyGradient
      ctx.fillRect(0, 0, width, height * 0.7)

      // Optimized stars rendering - update less frequently
      if (frameCount % PERFORMANCE_UPDATE_INTERVAL === 0) {
        stars.forEach((star) => {
          // Update star position if canvas was resized
          if (star.x > width) star.x = Math.random() * width
          if (star.y > height * 0.65) star.y = Math.random() * height * 0.65

          star.twinklePhase += star.twinkleSpeed * PERFORMANCE_UPDATE_INTERVAL
        })
      }

      // Batch render stars for better performance
      stars.forEach((star) => {
        const twinkle = Math.sin(star.twinklePhase) * 0.3 + 0.7
        const opacity = star.brightness * twinkle

        if (opacity > 0.15) {
          // Create simplified star glow
          const starGradient = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, star.size * 1.5)
          starGradient.addColorStop(0, `rgba(255, 255, 255, ${opacity})`)
          starGradient.addColorStop(0.7, `rgba(200, 220, 255, ${opacity * 0.4})`)
          starGradient.addColorStop(1, `rgba(200, 220, 255, 0)`)

          ctx.fillStyle = starGradient
          ctx.beginPath()
          ctx.arc(star.x, star.y, star.size * 1.5, 0, Math.PI * 2)
          ctx.fill()
        }
      })

      // Optimized shooting stars - create less frequently
      if (frameCount % 5 === 0) {
        createShootingStar()
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const star = shootingStars[i]

        // Update position
        star.x += star.vx
        star.y += star.vy
        star.life++

        // Add to trail
        star.trail.push({ x: star.x, y: star.y })
        if (star.trail.length > 12) {
          star.trail.shift()
        }

        // Draw trail
        ctx.strokeStyle = `rgba(255, 255, 255, ${1 - star.life / star.maxLife})`
        ctx.lineWidth = 2
        ctx.lineCap = "round"
        ctx.beginPath()
        star.trail.forEach((point, index) => {
          if (index === 0) {
            ctx.moveTo(point.x, point.y)
          } else {
            ctx.lineTo(point.x, point.y)
          }
        })
        ctx.stroke()

        // Draw shooting star head
        const headGradient = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, 8)
        headGradient.addColorStop(0, `rgba(255, 255, 255, ${1 - star.life / star.maxLife})`)
        headGradient.addColorStop(1, `rgba(255, 255, 255, 0)`)

        ctx.fillStyle = headGradient
        ctx.beginPath()
        ctx.arc(star.x, star.y, 8, 0, Math.PI * 2)
        ctx.fill()

        // Remove if expired or off screen
        if (star.life >= star.maxLife || star.x < -50 || star.x > width + 50 || star.y > height) {
          shootingStars.splice(i, 1)
        }
      }

      // Optimized mountain layers with reduced complexity
      mountainLayers.forEach((layer, layerIndex) => {
        ctx.fillStyle = layer.color
        ctx.globalAlpha = layer.opacity
        ctx.beginPath()

        const offsetX = (animationOffset * layer.speed * 0.8) % 15 // Slightly slower for smoother movement
        ctx.moveTo(-offsetX, height)

        // Simplified mountain drawing for better performance
        for (let i = 0; i < layer.heights.length; i += 2) {
          // Skip every other point for performance
          const x = i * 15 - offsetX
          const height_val = layer.heights[i]
          ctx.lineTo(x, height - height_val)
        }

        ctx.lineTo(width + 20, height)
        ctx.closePath()
        ctx.fill()
      })
      ctx.globalAlpha = 1

      // Enhanced ground with subtle texture
      const groundGradient = ctx.createLinearGradient(0, height * 0.8, 0, height)
      groundGradient.addColorStop(0, "#0a0a0a")
      groundGradient.addColorStop(0.5, "#050505")
      groundGradient.addColorStop(1, "#000000")
      ctx.fillStyle = groundGradient
      ctx.fillRect(0, height * 0.8, width, height * 0.2)

      // Enhanced train tracks with realistic details
      const trackY = height * 0.85

      // Gravel bed
      ctx.fillStyle = "#1a1a1a"
      ctx.fillRect(0, trackY - 8, width, 20)

      // Rails with metallic appearance
      const railGradient = ctx.createLinearGradient(0, trackY - 2, 0, trackY + 2)
      railGradient.addColorStop(0, "#4a4a4a")
      railGradient.addColorStop(0.5, "#666666")
      railGradient.addColorStop(1, "#333333")

      ctx.fillStyle = railGradient
      ctx.fillRect(0, trackY - 2, width, 3)
      ctx.fillRect(0, trackY + 6, width, 3)

      // Railroad ties with wood texture
      ctx.fillStyle = "#2a2a2a"
      const tieSpacing = 35
      for (let x = (animationOffset * 2) % tieSpacing; x < width; x += tieSpacing) {
        ctx.fillRect(x - 12, trackY - 6, 24, 16)

        // Wood grain effect
        ctx.strokeStyle = "#1a1a1a"
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(x - 10, trackY - 4)
        ctx.lineTo(x + 10, trackY - 4)
        ctx.moveTo(x - 10, trackY + 2)
        ctx.lineTo(x + 10, trackY + 2)
        ctx.stroke()
      }

      animationOffset += 1
      requestAnimationFrame(animate)
    }

    // Handle canvas resize during animation
    const handleResize = () => {
      resizeCanvas()
      createStars()
      createMountains()
    }

    // Debounced resize handler
    let resizeTimeout: NodeJS.Timeout
    const debouncedResize = () => {
      clearTimeout(resizeTimeout)
      resizeTimeout = setTimeout(handleResize, 100)
    }

    window.addEventListener("resize", debouncedResize)
    document.addEventListener("fullscreenchange", debouncedResize)

    requestAnimationFrame(animate)

    return () => {
      resizeObserver.disconnect()
      events.forEach((event) => {
        if (event.includes("fullscreen")) {
          document.removeEventListener(event, resizeCanvas)
        } else {
          window.removeEventListener(event, resizeCanvas)
        }
      })
      window.removeEventListener("resize", debouncedResize)
      document.removeEventListener("fullscreenchange", debouncedResize)
      clearTimeout(resizeTimeout)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 z-0"
      style={{
        width: "100%",
        height: "100%",
        display: "block",
      }}
    />
  )
}
