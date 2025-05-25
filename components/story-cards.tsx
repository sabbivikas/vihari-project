"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { getStories, searchStories, type Story } from "@/lib/story-service"
import { Search, User, Calendar } from "lucide-react"

const StoryCards: React.FC = () => {
  const [stories, setStories] = useState<Story[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [isSearching, setIsSearching] = useState(false)

  useEffect(() => {
    loadStories()
  }, [])

  const loadStories = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const fetchedStories = await getStories()
      setStories(fetchedStories)
    } catch (error) {
      console.error("Failed to load stories:", error)
      setError("Failed to load stories. Please try again later.")
      setStories([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      loadStories()
      return
    }

    setIsSearching(true)
    setError(null)

    try {
      const searchResults = await searchStories(query)
      setStories(searchResults)
    } catch (error) {
      console.error("Failed to search stories:", error)
      setError("Failed to search stories. Please try again.")
    } finally {
      setIsSearching(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-white/70 font-cormorant text-lg">Loading stories...</div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Search Bar */}
      <div className="mb-8">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50 w-5 h-5" />
          <input
            type="text"
            placeholder="Search stories..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              handleSearch(e.target.value)
            }}
            className="w-full pl-10 pr-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-transparent"
          />
          {isSearching && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white/50"></div>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="flex flex-col items-center justify-center p-8 mb-6">
          <div className="text-red-400 mb-4 font-cormorant text-lg">{error}</div>
          <button
            onClick={loadStories}
            className="px-6 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-colors font-cormorant"
          >
            Try Again
          </button>
        </div>
      )}

      {stories.length === 0 && !isLoading && !error && (
        <div className="flex items-center justify-center p-8">
          <div className="text-white/70 font-cormorant text-lg">
            {searchQuery ? "No stories found matching your search." : "No stories found."}
          </div>
        </div>
      )}

      {/* Stories Grid */}
      <div className="grid gap-6">
        {stories.map((story) => (
          <div
            key={story.id}
            className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20 hover:bg-white/15 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg"
          >
            <h3 className="text-xl font-cormorant text-white mb-3 font-medium">{story.title}</h3>
            <p className="text-white/80 mb-4 leading-relaxed font-light">{story.content}</p>
            <div className="flex justify-between items-center text-sm text-white/60">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4" />
                <span className="font-cormorant">{story.author}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span className="font-cormorant">{formatDate(story.created_at)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Load More Button (for future pagination) */}
      {stories.length > 0 && (
        <div className="flex justify-center mt-8">
          <button
            onClick={loadStories}
            className="px-6 py-3 bg-white/10 backdrop-blur-sm text-white rounded-lg hover:bg-white/20 transition-colors font-cormorant border border-white/20"
          >
            Refresh Stories
          </button>
        </div>
      )}
    </div>
  )
}

export default StoryCards
