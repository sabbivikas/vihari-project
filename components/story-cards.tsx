"use client"

import { useEffect, useState } from "react"
import { getStories, type Story } from "@/lib/story-service"
import { formatDistanceToNow } from "date-fns"
import { StoryDetailModal } from "./story-detail-modal"
import { useMediaQuery } from "@/hooks/use-media-query"

export function StoryCards() {
  const [stories, setStories] = useState<Story[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedStory, setSelectedStory] = useState<Story | null>(null)

  // Check if on mobile
  const isMobile = useMediaQuery("(max-width: 640px)")
  const isTablet = useMediaQuery("(min-width: 641px) and (max-width: 1024px)")

  // Function to load stories - extracted so it can be called from other components
  const loadStories = async () => {
    try {
      const data = await getStories()
      setStories(data)
      setError(null)
    } catch (error) {
      // Only set error state for unexpected errors
      setError("Unable to load stories. Please try again later.")
    } finally {
      setIsLoading(false)
    }
  }

  // Load stories on component mount
  useEffect(() => {
    loadStories()
  }, [])

  // Function to add a new story to the list without reloading
  const addNewStory = (story: Story) => {
    setStories((prevStories) => [story, ...prevStories])
  }

  // Make these functions available globally
  useEffect(() => {
    // @ts-ignore - Adding to window for global access
    window.storyActions = {
      loadStories,
      addNewStory,
    }

    return () => {
      // @ts-ignore - Clean up
      delete window.storyActions
    }
  }, [])

  if (isLoading) {
    return (
      <div className="py-8 sm:py-12 text-center text-amber-800/70 font-cormorant italic">
        Finding stories left at this stop...
      </div>
    )
  }

  if (error) {
    return <div className="py-8 sm:py-12 text-center text-amber-800/70 font-cormorant italic">{error}</div>
  }

  if (stories.length === 0) {
    return (
      <div className="py-8 sm:py-12 text-center text-amber-800/70 font-cormorant italic">
        No stories have been left at this stop yet. Be the first to share your story!
      </div>
    )
  }

  // Determine grid columns based on screen size
  const gridCols = isMobile ? "grid-cols-1" : isTablet ? "grid-cols-2" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"

  return (
    <>
      <div className={`grid ${gridCols} gap-4 sm:gap-6`}>
        {stories.map((story, index) => (
          <StoryCard
            key={story.id || index}
            story={story}
            index={index}
            onClick={() => setSelectedStory(story)}
            isMobile={isMobile}
          />
        ))}
      </div>

      {/* Story detail modal */}
      {selectedStory && (
        <StoryDetailModal story={selectedStory} isOpen={!!selectedStory} onClose={() => setSelectedStory(null)} />
      )}
    </>
  )
}

function StoryCard({
  story,
  index,
  onClick,
  isMobile,
}: {
  story: Story
  index: number
  onClick: () => void
  isMobile: boolean
}) {
  // Generate a random rotation between -3 and 3 degrees
  // Use less rotation on mobile for better readability
  const rotation = (Math.random() * (isMobile ? 3 : 6) - (isMobile ? 1.5 : 3)).toFixed(1)

  // Extract first few lines of content (about 100 characters)
  // Show less content on mobile
  const previewLength = isMobile ? 80 : 100
  const previewContent =
    story.content.length > previewLength ? `${story.content.substring(0, previewLength)}...` : story.content

  // Format the date
  const formattedDate = story.created_at
    ? formatDistanceToNow(new Date(story.created_at), { addSuffix: true })
    : "some time ago"

  return (
    <div
      className="animate-fade-in opacity-0 cursor-pointer transition-transform hover:scale-[1.02] active:scale-[0.98]"
      style={{
        animationDelay: `${index * 150}ms`,
        animationFillMode: "forwards",
        transform: `rotate(${rotation}deg)`,
      }}
      onClick={onClick}
    >
      <div
        className="bg-amber-50 border border-amber-200/70 rounded-sm p-3 sm:p-4 shadow-md
                    before:absolute before:inset-0 before:bg-[url('/paper-texture.jpg')] before:bg-cover 
                    before:opacity-30 before:mix-blend-overlay before:pointer-events-none
                    relative overflow-hidden"
      >
        {/* Title */}
        <h3 className="font-cormorant text-lg sm:text-xl text-amber-900 mb-2 pr-4">{story.title || "Untitled"}</h3>

        {/* Content preview */}
        <p className="font-cormorant text-sm sm:text-base text-amber-800 mb-3 sm:mb-4 whitespace-pre-line">
          {previewContent}
        </p>

        {/* Author and date */}
        <div className="font-cormorant text-xs sm:text-sm text-amber-700/80 italic">
          {story.author} · {formattedDate}
        </div>

        {/* Read more indicator - more prominent on mobile */}
        <div
          className={`mt-2 ${isMobile ? "text-sm text-amber-700/80" : "text-xs text-amber-700/60"} italic text-right`}
        >
          {isMobile ? "Tap to read" : "Click to read more"}
        </div>

        {/* Torn edge effect */}
        <div className="absolute bottom-0 left-0 right-0 h-2 bg-amber-50 overflow-hidden">
          <div className="w-full h-8 bg-amber-50 [mask-image:url('/torn-edge.png')] [mask-size:100%_100%]"></div>
        </div>
      </div>
    </div>
  )
}
