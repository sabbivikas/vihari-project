"use client"

import type React from "react"
import { useState } from "react"
import { addStory, type Story } from "@/lib/story-service"
import { Send, User, BookOpen, FileText } from "lucide-react"

interface StoryFormProps {
  onStoryAdded?: (story: Story) => void
}

const StoryForm: React.FC<StoryFormProps> = ({ onStoryAdded }) => {
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [author, setAuthor] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!title.trim() || !content.trim() || !author.trim()) {
      setError("All fields are required")
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      const newStory = await addStory({
        title: title.trim(),
        content: content.trim(),
        author: author.trim(),
      })

      // Reset form
      setTitle("")
      setContent("")
      setAuthor("")
      setSuccess(true)

      // Call callback if provided
      if (onStoryAdded) {
        onStoryAdded(newStory)
      }

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000)
    } catch (error) {
      console.error("Failed to add story:", error)
      setError("Failed to add story. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20">
        <h2 className="text-2xl font-cormorant text-white mb-6 text-center">Share Your Story</h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title Input */}
          <div>
            <label htmlFor="title" className="block text-white/80 mb-2 font-cormorant">
              <BookOpen className="inline w-4 h-4 mr-2" />
              Title
            </label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give your story a title..."
              className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-transparent"
              disabled={isSubmitting}
            />
          </div>

          {/* Author Input */}
          <div>
            <label htmlFor="author" className="block text-white/80 mb-2 font-cormorant">
              <User className="inline w-4 h-4 mr-2" />
              Author
            </label>
            <input
              type="text"
              id="author"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Your name or pseudonym..."
              className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-transparent"
              disabled={isSubmitting}
            />
          </div>

          {/* Content Textarea */}
          <div>
            <label htmlFor="content" className="block text-white/80 mb-2 font-cormorant">
              <FileText className="inline w-4 h-4 mr-2" />
              Story
            </label>
            <textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Tell your story..."
              rows={6}
              className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-transparent resize-none"
              disabled={isSubmitting}
            />
          </div>

          {/* Error Message */}
          {error && <div className="text-red-400 text-sm font-cormorant text-center">{error}</div>}

          {/* Success Message */}
          {success && (
            <div className="text-green-400 text-sm font-cormorant text-center">Story shared successfully!</div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-white/20 backdrop-blur-sm text-white rounded-lg hover:bg-white/30 transition-colors font-cormorant border border-white/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Sharing...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Share Story
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}

export default StoryForm
