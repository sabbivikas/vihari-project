"use client"

import { useState } from "react"
import { Feather } from "lucide-react"
import { StoryModal } from "./story-modal"

interface StoryButtonProps {
  isMobile?: boolean
}

export function StoryButton({ isMobile = false }: StoryButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <>
      <div className={`fixed ${isMobile ? "bottom-4 right-20" : "bottom-6 right-24"} z-50`}>
        <div className="group relative">
          <button
            onClick={() => setIsModalOpen(true)}
            className={`flex items-center justify-center ${isMobile ? "w-9 h-9" : "w-10 h-10 md:w-12 md:h-12"} rounded-full 
           bg-amber-50/70 shadow-lg transition-all duration-300 animate-breathing
           border border-amber-200/50 backdrop-blur-sm
           hover:scale-105 hover:shadow-amber-300/20 hover:shadow-lg
           focus:outline-none focus:ring-2 focus:ring-amber-200/50 focus:ring-opacity-50
           before:absolute before:inset-0 before:rounded-full before:bg-gradient-to-t 
           before:from-amber-100/70 before:to-amber-50/80 before:opacity-90 before:z-[-1]`}
            aria-label="Leave a Story"
          >
            <Feather className={`${isMobile ? "w-3.5 h-3.5" : "w-4 h-4 md:w-5 md:h-5"} text-amber-800/90`} />
            <div className="absolute inset-0 rounded-full bg-amber-400/5 animate-pulse-slow opacity-0 group-hover:opacity-100"></div>
          </button>

          {/* Subtle glow effect */}
          <div className="absolute inset-0 rounded-full bg-amber-300/20 blur-md -z-10"></div>

          {/* Tooltip - hidden on mobile */}
          {!isMobile && (
            <div
              className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 pointer-events-none
                        opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            >
              <div
                className="bg-amber-50/80 text-amber-900 px-2.5 py-1 rounded-md shadow-md text-xs whitespace-nowrap
            font-cormorant italic backdrop-blur-sm"
              >
                Leave a Story
              </div>
              <div className="w-2 h-2 bg-amber-50/90 rotate-45 absolute -bottom-1 left-1/2 -translate-x-1/2"></div>
            </div>
          )}
        </div>
      </div>

      <StoryModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  )
}
