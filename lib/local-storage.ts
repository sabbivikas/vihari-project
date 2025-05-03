import { isBrowser } from "./utils"

export interface LocalStory {
  id: string
  title: string
  content: string
  author: string
  created_at: string
}

// Define both old and new storage keys
const OLD_STORIES_STORAGE_KEY = "chapter-1-stories"
const STORIES_STORAGE_KEY = "bus-stop-stories"

// Function to migrate stories from old key to new key
export function migrateStoriesIfNeeded() {
  if (!isBrowser) return

  try {
    // Check if we have stories under the old key
    const oldStoriesJSON = localStorage.getItem(OLD_STORIES_STORAGE_KEY)

    if (oldStoriesJSON) {
      const oldStories = JSON.parse(oldStoriesJSON)

      // Check if we already have stories under the new key
      const newStoriesJSON = localStorage.getItem(STORIES_STORAGE_KEY)
      const newStories = newStoriesJSON ? JSON.parse(newStoriesJSON) : []

      // Combine stories, with old stories at the end (newer stories first)
      const combinedStories = [...newStories, ...oldStories]

      // Save combined stories to new key
      localStorage.setItem(STORIES_STORAGE_KEY, JSON.stringify(combinedStories))

      // We can keep the old stories for backup, but we'll use the new key going forward
    }
  } catch (error) {
    console.error("Error migrating stories:", error)
  }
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

    // Get existing stories from the new key
    const existingStoriesJSON = localStorage.getItem(STORIES_STORAGE_KEY)
    const existingStories: LocalStory[] = existingStoriesJSON ? JSON.parse(existingStoriesJSON) : []

    // Add new story
    const updatedStories = [newStory, ...existingStories]

    // Save back to localStorage with the new key
    localStorage.setItem(STORIES_STORAGE_KEY, JSON.stringify(updatedStories))

    return newStory
  } catch (error) {
    console.error("Error saving story to localStorage:", error)
    return null
  }
}

export function getStoriesFromLocalStorage(): LocalStory[] {
  if (!isBrowser) return []

  try {
    // First, try to get stories from the new key
    const storiesJSON = localStorage.getItem(STORIES_STORAGE_KEY)

    if (storiesJSON) {
      return JSON.parse(storiesJSON)
    }

    // If no stories found with new key, check the old key
    const oldStoriesJSON = localStorage.getItem(OLD_STORIES_STORAGE_KEY)

    if (oldStoriesJSON) {
      const oldStories = JSON.parse(oldStoriesJSON)

      // Migrate the stories to the new key for future use
      localStorage.setItem(STORIES_STORAGE_KEY, oldStoriesJSON)

      return oldStories
    }

    // If no stories found in either location, return empty array
    return []
  } catch (error) {
    console.error("Error getting stories from localStorage:", error)
    return []
  }
}
