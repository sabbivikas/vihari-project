"use client"

import type React from "react"

import { useState } from "react"
import { createStory } from "@/lib/story-service"
import { useToast } from "@/hooks/use-toast"
import { useMediaQuery } from "@/hooks/use-media-query"

interface StoryFormProps {
  onSuccess: () => void
}

export function StoryForm({ onSuccess }: StoryFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    author: "",
  })
  const { toast } = useToast()
  const isMobile = useMediaQuery("(max-width: 640px)")

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.content.trim()) {
      return // Content is required
    }

    try {
      setIsSubmitting(true)
      const result = await createStory({
        title: formData.title.trim() || "Untitled",
        content: formData.content.trim(),
        author: formData.author.trim() || "Anonymous",
      })

      if (result) {
        // Add the new story to the list immediately
        // @ts-ignore - Using the global storyActions
        if (window.storyActions && window.storyActions.addNewStory) {
          // @ts-ignore
          window.storyActions.addNewStory(result)
        }

        onSuccess()
      } else {
        toast({
          title: "Something went wrong",
          description: "Your story couldn't be saved. Please try again.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Failed to submit story:", error)
      toast({
        title: "Failed to save your story",
        description: "Please try again later.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
      {/* Title field */}
      <div>
        <label htmlFor="title" className="block font-cormorant text-base sm:text-lg text-amber-900 mb-1">
          Title <span className="text-amber-700/70 text-xs sm:text-sm">(optional)</span>
        </label>
        <input
          type="text"
          id="title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-transparent border-b border-amber-800/30 focus:border-amber-800
                   font-cormorant text-base sm:text-lg text-amber-900 placeholder-amber-700/50
                   focus:outline-none focus:ring-0"
          placeholder="Give your story a title..."
        />
      </div>

      {/* Story content field */}
      <div>
        <label htmlFor="content" className="block font-cormorant text-base sm:text-lg text-amber-900 mb-1">
          Story <span className="text-amber-700 text-xs sm:text-sm">(required)</span>
        </label>
        <div className="relative">
          <textarea
            id="content"
            name="content"
            value={formData.content}
            onChange={handleChange}
            required
            rows={isMobile ? 5 : 6}
            className="w-full px-3 py-2 bg-amber-50/80 border border-amber-800/30 rounded-sm
                     font-cormorant text-base sm:text-lg text-amber-900 placeholder-amber-700/50
                     focus:outline-none focus:ring-1 focus:ring-amber-800/50
                     [background-image:repeating-linear-gradient(transparent,transparent_27px,#d4a76a30_28px)]
                     bg-[length:100%_28px] leading-7 tracking-wide"
            placeholder="Once upon a time..."
            style={{ lineHeight: "28px" }}
          />
        </div>
      </div>

      {/* Author field */}
      <div>
        <label htmlFor="author" className="block font-cormorant text-base sm:text-lg text-amber-900 mb-1">
          Name <span className="text-amber-700/70 text-xs sm:text-sm">(optional, defaults to Anonymous)</span>
        </label>
        <input
          type="text"
          id="author"
          name="author"
          value={formData.author}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-transparent border-b border-amber-800/30 focus:border-amber-800
                   font-cormorant text-base sm:text-lg text-amber-900 placeholder-amber-700/50
                   focus:outline-none focus:ring-0"
          placeholder="Anonymous"
        />
      </div>

      {/* Submit button */}
      <div className="flex justify-center pt-2 sm:pt-4">
        <button
          type="submit"
          disabled={isSubmitting || !formData.content.trim()}
          className="relative px-4 sm:px-6 py-2 bg-amber-100 border border-amber-800/30 rounded-sm shadow
                   font-cormorant text-base sm:text-lg font-medium text-amber-900
                   hover:bg-amber-200/80 transition-colors duration-200
                   disabled:opacity-50 disabled:cursor-not-allowed
                   before:absolute before:inset-0 before:bg-[url('/stamp-texture.jpg')] before:bg-cover 
                   before:opacity-20 before:mix-blend-overlay before:pointer-events-none"
        >
          {isSubmitting ? "Leaving story..." : "Leave it here"}
        </button>
      </div>
    </form>
  )
}
