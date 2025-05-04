"use client"
import { X } from "lucide-react"
import { StoryForm } from "./story-form"
import { useToast } from "@/hooks/use-toast"
import { useMediaQuery } from "@/hooks/use-media-query"
import { useEffect } from "react"

interface StoryModalProps {
  isOpen: boolean
  onClose: () => void
}

export function StoryModal({ isOpen, onClose }: StoryModalProps) {
  const { toast } = useToast()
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

  const handleSuccess = () => {
    onClose()
    toast({
      title: "Story left at the stop",
      description: "Someone might find it someday.",
      duration: 5000,
    })
  }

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
        className="relative max-w-lg w-full max-h-[90vh] overflow-y-auto transform transition-all"
        style={{
          transform: `rotate(${Math.random() * (isMobile ? 1 : 2) - (isMobile ? 0.5 : 1)}deg)`,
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
            <h2 className="text-center font-cormorant text-xl sm:text-2xl md:text-3xl italic text-amber-900 mb-4 sm:mb-6 pr-8">
              Write your story at this stop
            </h2>

            <StoryForm onSuccess={handleSuccess} />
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
