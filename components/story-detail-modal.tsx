"use client"

import { X } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import type { Story } from "@/lib/story-service"
import { useEffect } from "react"
import { useMediaQuery } from "@/hooks/use-media-query"

interface StoryDetailModalProps {
  story: Story
  isOpen: boolean
  onClose: () => void
}

export function StoryDetailModal({ story, isOpen, onClose }: StoryDetailModalProps) {
  const isMobile = useMediaQuery("(max-width: 640px)")

  // Prevent body scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [isOpen])

  if (!isOpen) return null

  // Format the date
  const formattedDate = story.created_at
    ? formatDistanceToNow(new Date(story.created_at), { addSuffix: true })
    : "some time ago"

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-sm"
      onClick={(e) => {
        // Close when clicking the backdrop (but not the content)
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto transform transition-all"
        style={{
          transform: `rotate(${Math.random() * 1.5 - 0.75}deg)`,
        }}
      >
        {/* Paper texture background */}
        <div
          className="relative bg-amber-50 rounded-sm shadow-xl border border-amber-200/50 p-3 sm:p-5 md:p-7
                   before:absolute before:inset-0 before:bg-[url('/paper-texture.jpg')] before:bg-cover before:opacity-30 before:mix-blend-overlay
                   before:pointer-events-none"
        >
          {/* Close button - larger touch target on mobile */}
          <button
            onClick={onClose}
            className={`absolute ${isMobile ? "top-1 right-1 p-2" : "top-2 right-2 sm:top-3 sm:right-3 p-1"} 
                      text-amber-800/60 hover:text-amber-800/90 
                      transition-colors rounded-full hover:bg-amber-800/10 z-20`}
            aria-label="Close modal"
          >
            <X className={`${isMobile ? "w-5 h-5" : "w-4 h-4 sm:w-5 sm:h-5"}`} />
          </button>

          {/* Content */}
          <div className="relative z-10">
            {/* Title */}
            <h2 className="text-center font-cormorant text-xl sm:text-2xl md:text-3xl italic text-amber-900 mb-3 sm:mb-5 pr-8">
              {story.title || "Untitled"}
            </h2>

            {/* Author and date */}
            <div className="text-center font-cormorant text-sm sm:text-base text-amber-700/80 italic mb-4 sm:mb-6">
              By {story.author} · {formattedDate}
            </div>

            {/* Story content */}
            <div className="font-cormorant text-base sm:text-lg text-amber-900 whitespace-pre-line leading-relaxed">
              {story.content}
            </div>
          </div>

          {/* Torn edge effect */}
          <div className="absolute bottom-0 left-0 right-0 h-4 bg-amber-50 overflow-hidden">
            <div className="w-full h-16 bg-amber-50 [mask-image:url('/torn-edge.png')] [mask-size:100%_100%]"></div>
          </div>
        </div>
      </div>
    </div>
  )
}
