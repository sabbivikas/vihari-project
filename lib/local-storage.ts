import { isBrowser } from "./utils"

export interface LocalStory {
  id: string
  title: string
  content: string
  author: string
  created_at: string
}

export function saveStoryToLocalStorage(story: Omit<LocalStory, "id" | "created_at">) {
  if (!isBrowser) return null

  try {
    const id = `local-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
    const created_at = new Date().toISOString()

    const newStory: LocalStory = {
      id,
      title: story.title,
      content: story.content,
      author: story.author,
      created_at,
    }

    // Get existing stories
    const existingStoriesJSON = localStorage.getItem("chapter-1-stories")
    const existingStories: LocalStory[] = existingStoriesJSON ? JSON.parse(existingStoriesJSON) : []

    // Add new story
    const updatedStories = [newStory, ...existingStories]

    // Save back to localStorage
    localStorage.setItem("chapter-1-stories", JSON.stringify(updatedStories))

    return newStory
  } catch (error) {
    console.error("Error saving story to localStorage:", error)
    return null
  }
}

export function getStoriesFromLocalStorage(): LocalStory[] {
  if (!isBrowser) return []

  try {
    const storiesJSON = localStorage.getItem("chapter-1-stories")
    return storiesJSON ? JSON.parse(storiesJSON) : []
  } catch (error) {
    console.error("Error getting stories from localStorage:", error)
    return []
  }
}
