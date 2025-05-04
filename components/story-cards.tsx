"use client"

import { useEffect, useState } from "react"
import { getStories, type Story } from "@/lib/story-service"
import { formatDistanceToNow } from "date-fns"
import { StoryDetailModal } from "./story-detail-modal"

export function StoryCards() {
  const [stories, setStories] = useState<Story[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedStory, setSelectedStory] = useState<Story | null>(null)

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

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {stories.map((story, index) => (
          <StoryCard key={story.id || index} story={story} index={index} onClick={() => setSelectedStory(story)} />
        ))}
      </div>

      {/* Story detail modal */}
      {selectedStory && (
        <StoryDetailModal story={selectedStory} isOpen={!!selectedStory} onClose={() => setSelectedStory(null)} />
      )}
    </>
  )
}

function StoryCard({ story, index, onClick }: { story: Story; index: number; onClick: () => void }) {
  // Generate a random rotation between -3 and 3 degrees
  const rotation = (Math.random() * 6 - 3).toFixed(1)

  // Extract first few lines of content (about 100 characters)
  const previewContent = story.content.length > 100 ? `${story.content.substring(0, 100)}...` : story.content

  // Format the date
  const formattedDate = story.created_at
    ? formatDistanceToNow(new Date(story.created_at), { addSuffix: true })
    : "some time ago"

  return (
    <div
      className="animate-fade-in opacity-0 cursor-pointer transition-transform hover:scale-[1.02]"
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
        <h3 className="font-cormorant text-lg sm:text-xl text-amber-900 mb-2">{story.title || "Untitled"}</h3>

        {/* Content preview */}
        <p className="font-cormorant text-sm sm:text-base text-amber-800 mb-3 sm:mb-4 whitespace-pre-line">
          {previewContent}
        </p>

        {/* Author and date */}
        <div className="font-cormorant text-xs sm:text-sm text-amber-700/80 italic">
          {story.author} · {formattedDate}
        </div>

        {/* Read more indicator */}
        <div className="mt-2 text-xs text-amber-700/60 italic text-right">Click to read more</div>

        {/* Torn edge effect */}
        <div className="absolute bottom-0 left-0 right-0 h-2 bg-amber-50 overflow-hidden">
          <div className="w-full h-8 bg-amber-50 [mask-image:url('/torn-edge.png')] [mask-size:100%_100%]"></div>
        </div>
      </div>
    </div>
  )
}
