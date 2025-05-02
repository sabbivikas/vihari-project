"use client"

interface GhibliBackgroundProps {
  timeOfDay: "day" | "night"
  scene: "hills" | "forest" | "ocean"
}

export function GhibliBackground({ timeOfDay, scene }: GhibliBackgroundProps) {
  // Get the appropriate background image based on time of day and scene
  const getBackgroundImage = () => {
    if (scene === "hills") {
      return timeOfDay === "day" ? "/ghibli-hills-day.jpg" : "/ghibli-hills-night.jpg"
    } else if (scene === "forest") {
      return timeOfDay === "day" ? "/ghibli-forest-day.jpg" : "/ghibli-forest-night.jpg"
    } else {
      return timeOfDay === "day" ? "/ghibli-ocean-day.jpg" : "/ghibli-ocean-night.jpg"
    }
  }

  // For demo purposes, we'll use placeholder images
  const placeholderImage = "/placeholder.svg?height=1080&width=1920"

  return (
    <div className="absolute inset-0 z-0">
      {/* Main background image */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-opacity duration-1000"
        style={{
          backgroundImage: `url(${placeholderImage})`,
          opacity: 0.9,
        }}
      />

      {/* Overlay to adjust mood based on time of day */}
      <div
        className={`absolute inset-0 transition-colors duration-1000 ${
          timeOfDay === "day"
            ? "bg-gradient-to-b from-sky-400/10 to-amber-200/20"
            : "bg-gradient-to-b from-indigo-900/40 to-purple-900/30"
        }`}
      />

      {/* Foreground elements (silhouettes, etc.) */}
      <div className="absolute inset-x-0 bottom-0 h-1/4">
        {scene === "hills" && (
          <div
            className="absolute inset-x-0 bottom-0 h-32 bg-contain bg-bottom bg-repeat-x"
            style={{
              backgroundImage: "url(/placeholder.svg?height=200&width=1920)",
              opacity: timeOfDay === "day" ? 0.8 : 0.5,
            }}
          />
        )}

        {scene === "forest" && (
          <div
            className="absolute inset-x-0 bottom-0 h-48 bg-contain bg-bottom bg-repeat-x"
            style={{
              backgroundImage: "url(/placeholder.svg?height=300&width=1920)",
              opacity: timeOfDay === "day" ? 0.8 : 0.5,
            }}
          />
        )}

        {scene === "ocean" && (
          <div
            className="absolute inset-x-0 bottom-0 h-24 bg-contain bg-bottom bg-repeat-x"
            style={{
              backgroundImage: "url(/placeholder.svg?height=150&width=1920)",
              opacity: timeOfDay === "day" ? 0.8 : 0.5,
            }}
          />
        )}
      </div>
    </div>
  )
}
