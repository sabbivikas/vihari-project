"use client"

import type { Story } from "./story-service"

export const getStoriesFromLocalStorage = (): Story[] => {
  if (typeof window === "undefined") return []

  try {
    const storiesJson = localStorage.getItem("stories")
    if (!storiesJson) return []
    return JSON.parse(storiesJson)
  } catch (error) {
    console.error("Error reading stories from localStorage:", error)
    return []
  }
}

export const saveStoriesToLocalStorage = (stories: Story[]): void => {
  if (typeof window === "undefined") return

  try {
    localStorage.setItem("stories", JSON.stringify(stories))
  } catch (error) {
    console.error("Error saving stories to localStorage:", error)
  }
}

export const addStoryToLocalStorage = (story: Omit<Story, "id" | "created_at">): Story => {
  const newStory: Story = {
    id: Date.now().toString(),
    ...story,
    created_at: new Date().toISOString(),
  }

  const existingStories = getStoriesFromLocalStorage()
  const updatedStories = [newStory, ...existingStories]
  saveStoriesToLocalStorage(updatedStories)

  return newStory
}
