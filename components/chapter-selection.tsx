"use client"

import { useState } from "react"
import { Bus, Train } from "lucide-react"

interface ChapterSelectionProps {
  onChapterSelect: (chapter: "one" | "two") => void
}

export function ChapterSelection({ onChapterSelect }: ChapterSelectionProps) {
  const [hoveredChapter, setHoveredChapter] = useState<"one" | "two" | null>(null)
  const [openingChapter, setOpeningChapter] = useState<"one" | "two" | null>(null)
  const [isTransitioning, setIsTransitioning] = useState(false)

  const handleChapterSelect = (chapter: "one" | "two") => {
    setOpeningChapter(chapter)

    // Natural book opening animation
    setTimeout(() => {
      setIsTransitioning(true)

      // Fade out and transition to chapter
      setTimeout(() => {
        onChapterSelect(chapter)
      }, 1200)
    }, 600)
  }

  return (
    <div
      className={`fixed inset-0 bg-gradient-to-b from-gray-900 via-black to-gray-900 flex items-center justify-center transition-opacity duration-1000 ${
        isTransitioning ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* Minimal ambient elements */}
      <div className="absolute inset-0 overflow-hidden">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-0.5 h-0.5 bg-white/20 rounded-full animate-pulse"
            style={{
              left: `${20 + Math.random() * 60}%`,
              top: `${20 + Math.random() * 60}%`,
              animationDelay: `${Math.random() * 4}s`,
              animationDuration: `${4 + Math.random() * 2}s`,
            }}
          />
        ))}
      </div>

      <div className="flex items-center justify-center gap-16 md:gap-24">
        {/* Chapter One Book */}
        <div
          className={`relative group cursor-pointer transition-all duration-500 ${
            hoveredChapter === "one" ? "scale-105" : hoveredChapter === "two" ? "scale-95 opacity-80" : ""
          } ${openingChapter === "one" ? "animate-[naturalBookOpen_1.2s_ease-out_forwards]" : ""}`}
          onMouseEnter={() => setHoveredChapter("one")}
          onMouseLeave={() => setHoveredChapter(null)}
          onClick={() => handleChapterSelect("one")}
        >
          {/* Book */}
          <div
            className="relative w-36 h-52 md:w-44 md:h-64 bg-gradient-to-br from-slate-800 via-blue-900 to-slate-900 rounded-r-lg shadow-2xl border-r border-slate-600"
            style={{
              transformStyle: "preserve-3d",
              transform: hoveredChapter === "one" ? "rotateY(-8deg)" : "rotateY(-2deg)",
              boxShadow: "8px 8px 24px rgba(0,0,0,0.6), inset -2px 0 8px rgba(0,0,0,0.3)",
            }}
          >
            {/* Book spine (left side) */}
            <div
              className="absolute left-0 top-0 w-3 h-full bg-gradient-to-b from-slate-700 via-blue-800 to-slate-800 rounded-l-lg"
              style={{
                transform: "rotateY(-90deg) translateZ(1.5px)",
                transformOrigin: "right center",
              }}
            />

            {/* Book pages effect */}
            <div className="absolute right-1 top-2 w-0.5 h-[calc(100%-16px)] bg-yellow-100/40 rounded-sm" />
            <div className="absolute right-2 top-3 w-0.5 h-[calc(100%-24px)] bg-yellow-100/30 rounded-sm" />
            <div className="absolute right-3 top-4 w-0.5 h-[calc(100%-32px)] bg-yellow-100/20 rounded-sm" />

            {/* Cover content */}
            <div className="absolute inset-0 p-6 flex flex-col justify-between">
              {/* Top section with icon */}
              <div className="flex justify-center">
                <div className="w-12 h-12 bg-blue-400/20 rounded-full flex items-center justify-center backdrop-blur-sm border border-blue-300/30">
                  <Bus className="w-6 h-6 text-blue-200" />
                </div>
              </div>

              {/* Title section */}
              <div className="text-center">
                <div className="text-blue-200 font-serif text-lg md:text-xl font-bold mb-2 leading-tight">
                  Two Stops
                  <br />
                  Apart
                </div>
                <div className="text-blue-300/80 font-serif text-sm italic">Chapter -1</div>
              </div>

              {/* Bottom decorative element */}
              <div className="flex justify-center">
                <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-blue-300/50 to-transparent" />
              </div>
            </div>

            {/* Hover glow */}
            <div
              className={`absolute inset-0 bg-gradient-to-br from-blue-400/10 to-transparent rounded-r-lg transition-opacity duration-300 ${
                hoveredChapter === "one" ? "opacity-100" : "opacity-0"
              }`}
            />
          </div>
        </div>

        {/* Chapter Two Book */}
        <div
          className={`relative group cursor-pointer transition-all duration-500 ${
            hoveredChapter === "two" ? "scale-105" : hoveredChapter === "one" ? "scale-95 opacity-80" : ""
          } ${openingChapter === "two" ? "animate-[naturalBookOpen_1.2s_ease-out_forwards]" : ""}`}
          onMouseEnter={() => setHoveredChapter("two")}
          onMouseLeave={() => setHoveredChapter(null)}
          onClick={() => handleChapterSelect("two")}
        >
          {/* Book */}
          <div
            className="relative w-36 h-52 md:w-44 md:h-64 bg-gradient-to-br from-emerald-900 via-green-800 to-emerald-900 rounded-r-lg shadow-2xl border-r border-emerald-600"
            style={{
              transformStyle: "preserve-3d",
              transform: hoveredChapter === "two" ? "rotateY(-8deg)" : "rotateY(-2deg)",
              boxShadow: "8px 8px 24px rgba(0,0,0,0.6), inset -2px 0 8px rgba(0,0,0,0.3)",
            }}
          >
            {/* Book spine (left side) */}
            <div
              className="absolute left-0 top-0 w-3 h-full bg-gradient-to-b from-emerald-700 via-green-700 to-emerald-800 rounded-l-lg"
              style={{
                transform: "rotateY(-90deg) translateZ(1.5px)",
                transformOrigin: "right center",
              }}
            />

            {/* Book pages effect */}
            <div className="absolute right-1 top-2 w-0.5 h-[calc(100%-16px)] bg-yellow-100/40 rounded-sm" />
            <div className="absolute right-2 top-3 w-0.5 h-[calc(100%-24px)] bg-yellow-100/30 rounded-sm" />
            <div className="absolute right-3 top-4 w-0.5 h-[calc(100%-32px)] bg-yellow-100/20 rounded-sm" />

            {/* Cover content */}
            <div className="absolute inset-0 p-6 flex flex-col justify-between">
              {/* Top section with icon */}
              <div className="flex justify-center">
                <div className="w-12 h-12 bg-green-400/20 rounded-full flex items-center justify-center backdrop-blur-sm border border-green-300/30">
                  <Train className="w-6 h-6 text-green-200" />
                </div>
              </div>

              {/* Title section */}
              <div className="text-center">
                <div className="text-green-200 font-serif text-lg md:text-xl font-bold mb-2 leading-tight">
                  Through the
                  <br />
                  Valley
                </div>
                <div className="text-green-300/80 font-serif text-sm italic">Chapter 2</div>
              </div>

              {/* Bottom decorative element */}
              <div className="flex justify-center">
                <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-green-300/50 to-transparent" />
              </div>
            </div>

            {/* Hover glow */}
            <div
              className={`absolute inset-0 bg-gradient-to-br from-green-400/10 to-transparent rounded-r-lg transition-opacity duration-300 ${
                hoveredChapter === "two" ? "opacity-100" : "opacity-0"
              }`}
            />
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes naturalBookOpen {
          0% {
            transform: rotateY(-2deg) scale(1);
            opacity: 1;
          }
          30% {
            transform: rotateY(-15deg) scale(1.02);
            opacity: 0.9;
          }
          60% {
            transform: rotateY(-45deg) scale(1.05);
            opacity: 0.7;
          }
          80% {
            transform: rotateY(-75deg) scale(1.1);
            opacity: 0.4;
          }
          100% {
            transform: rotateY(-90deg) scale(1.2);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  )
}
