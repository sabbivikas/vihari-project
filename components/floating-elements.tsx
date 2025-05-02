"use client"

import { useEffect, useRef } from "react"

interface FloatingElementsProps {
  timeOfDay: "day" | "night"
  weather: "clear" | "rain" | "snow"
}

export function FloatingElements({ timeOfDay, weather }: FloatingElementsProps) {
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

    // Floating elements (dust particles, leaves, etc.)
    const elements: {
      x: number
      y: number
      size: number
      opacity: number
      speed: number
      type: "dust" | "leaf" | "spirit"
      rotation: number
      rotationSpeed: number
    }[] = []

    // Create floating elements
    const createElements = () => {
      const density = Math.floor(canvas.width / 30) // Adjust for more/less elements

      // Clear existing elements
      elements.length = 0

      // Create new elements based on time of day and weather
      for (let i = 0; i < density; i++) {
        // Determine element type based on scene
        let type: "dust" | "leaf" | "spirit" = "dust"

        if (timeOfDay === "night") {
          // More spirits at night
          type = Math.random() > 0.7 ? "spirit" : "dust"
        } else {
          // More leaves during day if not raining/snowing
          if (weather === "clear") {
            type = Math.random() > 0.7 ? "leaf" : "dust"
          }
        }

        elements.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: type === "dust" ? Math.random() * 2 + 1 : Math.random() * 5 + 3,
          opacity: Math.random() * 0.5 + 0.2,
          speed: type === "dust" ? Math.random() * 0.5 + 0.1 : Math.random() * 1 + 0.5,
          type,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() * 0.02 - 0.01) * (type === "leaf" ? 5 : 1),
        })
      }
    }

    createElements()

    // When weather or time of day changes, recreate elements
    const recreateElements = () => {
      createElements()
    }

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw and update elements
      for (let i = 0; i < elements.length; i++) {
        const element = elements[i]

        ctx.save()
        ctx.translate(element.x, element.y)
        ctx.rotate(element.rotation)

        if (element.type === "dust") {
          // Draw dust particle (simple circle)
          ctx.beginPath()
          ctx.arc(0, 0, element.size, 0, Math.PI * 2)
          ctx.fillStyle =
            timeOfDay === "day" ? `rgba(255, 255, 255, ${element.opacity})` : `rgba(180, 180, 255, ${element.opacity})`
          ctx.fill()
        } else if (element.type === "leaf") {
          // Draw leaf (simple oval)
          ctx.beginPath()
          ctx.ellipse(0, 0, element.size, element.size / 2, 0, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(100, 200, 100, ${element.opacity})`
          ctx.fill()
        } else if (element.type === "spirit") {
          // Draw spirit (glowing circle)
          const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, element.size * 2)
          gradient.addColorStop(0, `rgba(200, 220, 255, ${element.opacity})`)
          gradient.addColorStop(1, `rgba(200, 220, 255, 0)`)

          ctx.beginPath()
          ctx.arc(0, 0, element.size * 2, 0, Math.PI * 2)
          ctx.fillStyle = gradient
          ctx.fill()
        }

        ctx.restore()

        // Move the element
        element.y -= element.speed
        element.x += Math.sin(element.y / 50) * 0.5
        element.rotation += element.rotationSpeed

        // Reset if off screen
        if (element.y < -element.size * 2) {
          element.y = canvas.height + element.size
          element.x = Math.random() * canvas.width
        }
      }

      requestAnimationFrame(animate)
    }

    const animationId = requestAnimationFrame(animate)

    // Recreate elements when props change
    recreateElements()

    return () => {
      window.removeEventListener("resize", resizeCanvas)
      cancelAnimationFrame(animationId)
    }
  }, [timeOfDay, weather])

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-1" />
}
