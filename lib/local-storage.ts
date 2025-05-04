import { isBrowser } from "./utils"

export interface LocalStory {
  id: string
  title: string
  content: string
  author: string
  created_at: string
}

// Define all possible storage keys to check
const STORAGE_KEYS = ["bus-stop-stories", "chapter-1-stories"]

// Function to migrate stories from all keys to the primary key
export function migrateStoriesIfNeeded() {
  if (!isBrowser) return

  try {
    // Collect all stories from all keys
    let allStories: LocalStory[] = []
    let needsMigration = false

    // Check each key for stories
    for (const key of STORAGE_KEYS) {
      if (key !== STORAGE_KEYS[0]) {
        // Skip the primary key
        const storiesJSON = localStorage.getItem(key)
        if (storiesJSON) {
          try {
            const stories = JSON.parse(storiesJSON)
            if (Array.isArray(stories) && stories.length > 0) {
              allStories = [...allStories, ...stories]
              needsMigration = true
            }
          } catch (e) {
            console.error(`Error parsing stories from ${key}:`, e)
          }
        }
      }
    }

    // Get stories from the primary key
    const primaryStoriesJSON = localStorage.getItem(STORAGE_KEYS[0])
    let primaryStories: LocalStory[] = []
    if (primaryStoriesJSON) {
      try {
        const parsed = JSON.parse(primaryStoriesJSON)
        if (Array.isArray(parsed)) {
          primaryStories = parsed
        }
      } catch (e) {
        console.error(`Error parsing stories from ${STORAGE_KEYS[0]}:`, e)
      }
    }

    // If we found any stories in other keys, migrate them
    if (needsMigration) {
      // Combine with primary key stories
      allStories = [...primaryStories, ...allStories]

      // Sort by created_at date (newest first)
      allStories.sort((a, b) => {
        const dateA = new Date(a.created_at || 0).getTime()
        const dateB = new Date(b.created_at || 0).getTime()
        return dateB - dateA
      })

      // Save to primary key
      localStorage.setItem(STORAGE_KEYS[0], JSON.stringify(allStories))

      console.log(`Migrated ${allStories.length} stories to ${STORAGE_KEYS[0]}`)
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

    // Get existing stories from the primary key
    const existingStoriesJSON = localStorage.getItem(STORAGE_KEYS[0])
    const existingStories: LocalStory[] = existingStoriesJSON ? JSON.parse(existingStoriesJSON) : []

    // Add new story
    const updatedStories = [newStory, ...existingStories]

    // Save back to localStorage with the primary key
    localStorage.setItem(STORAGE_KEYS[0], JSON.stringify(updatedStories))

    return newStory
  } catch (error) {
    console.error("Error saving story to localStorage:", error)
    return null
  }
}

export function getStoriesFromLocalStorage(): LocalStory[] {
  if (!isBrowser) return []

  try {
    // First, ensure stories are migrated
    migrateStoriesIfNeeded()

    // Get stories from the primary key
    const storiesJSON = localStorage.getItem(STORAGE_KEYS[0])
    if (storiesJSON) {
      const stories = JSON.parse(storiesJSON)
      return Array.isArray(stories) ? stories : []
    }

    // If no stories in primary key, check other keys as fallback
    for (let i = 1; i < STORAGE_KEYS.length; i++) {
      const key = STORAGE_KEYS[i]
      const oldStoriesJSON = localStorage.getItem(key)
      if (oldStoriesJSON) {
        try {
          const oldStories = JSON.parse(oldStoriesJSON)
          if (Array.isArray(oldStories) && oldStories.length > 0) {
            // Save to primary key for future use
            localStorage.setItem(STORAGE_KEYS[0], oldStoriesJSON)
            return oldStories
          }
        } catch (e) {
          console.error(`Error parsing stories from ${key}:`, e)
        }
      }
    }

    // If no stories found in any location, return empty array
    return []
  } catch (error) {
    console.error("Error getting stories from localStorage:", error)
    return []
  }
}
