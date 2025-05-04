"use client"

import { X } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import type { Story } from "@/lib/story-service"

interface StoryDetailModalProps {
  story: Story
  isOpen: boolean
  onClose: () => void
}

export function StoryDetailModal({ story, isOpen, onClose }: StoryDetailModalProps) {
  if (!isOpen) return null

  // Format the date
  const formattedDate = story.created_at
    ? formatDistanceToNow(new Date(story.created_at), { addSuffix: true })
    : "some time ago"

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-sm">
      <div
        className="relative max-w-2xl w-full max-h-[90vh] overflow-y-auto transform transition-all"
        style={{
          transform: `rotate(${Math.random() * 1.5 - 0.75}deg)`,
        }}
      >
        {/* Paper texture background */}
        <div
          className="relative bg-amber-50 rounded-sm shadow-xl border border-amber-200/50 p-4 sm:p-6 md:p-8
                   before:absolute before:inset-0 before:bg-[url('/paper-texture.jpg')] before:bg-cover before:opacity-30 before:mix-blend-overlay
                   before:pointer-events-none"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-2 right-2 sm:top-3 sm:right-3 text-amber-800/60 hover:text-amber-800/90 
           transition-colors p-1 rounded-full hover:bg-amber-800/10"
            aria-label="Close modal"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          {/* Content */}
          <div className="relative z-10">
            {/* Title */}
            <h2 className="text-center font-cormorant text-xl sm:text-2xl md:text-3xl italic text-amber-900 mb-4 sm:mb-6">
              {story.title || "Untitled"}
            </h2>

            {/* Author and date */}
            <div className="text-center font-cormorant text-sm sm:text-base text-amber-700/80 italic mb-6">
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
