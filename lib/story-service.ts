import { supabase } from "./supabase"
import { saveStoryToLocalStorage, getStoriesFromLocalStorage, migrateStoriesIfNeeded } from "./local-storage"

export interface Story {
  id?: string
  title: string
  content: string
  author: string
  created_at?: string
}

// Flag to track if we should use localStorage directly
// Store this in localStorage so it persists between page reloads
const getUseLocalStorageFlag = (): boolean => {
  if (typeof window === "undefined") return false
  return localStorage.getItem("useLocalStorageOnly") === "true"
}

const setUseLocalStorageFlag = (value: boolean): void => {
  if (typeof window === "undefined") return
  localStorage.setItem("useLocalStorageOnly", value ? "true" : "false")
}

let useLocalStorageOnly = getUseLocalStorageFlag()

// Ensure we migrate stories on module load
if (typeof window !== "undefined") {
  // Run migration on module load
  migrateStoriesIfNeeded()
}

export async function createStory(story: Story) {
  try {
    // If we already know the table doesn't exist, use localStorage directly
    if (useLocalStorageOnly) {
      return saveStoryToLocalStorage({
        title: story.title || "Untitled",
        content: story.content,
        author: story.author || "Anonymous",
      })
    }

    // Try to save to Supabase first
    const { data, error } = await supabase
      .from("stories")
      .insert([
        {
          title: story.title || "Untitled",
          content: story.content,
          author: story.author || "Anonymous",
          key: "bus-stop-stories",
        },
      ])
      .select()

    if (error) {
      // If the table doesn't exist, set the flag to use localStorage directly next time
      if (error.message && error.message.includes("does not exist")) {
        useLocalStorageOnly = true
        setUseLocalStorageFlag(true)
      }

      // Fallback to localStorage
      return saveStoryToLocalStorage({
        title: story.title || "Untitled",
        content: story.content,
        author: story.author || "Anonymous",
      })
    }

    return data?.[0]
  } catch (error) {
    // Fallback to localStorage for any other errors
    return saveStoryToLocalStorage({
      title: story.title || "Untitled",
      content: story.content,
      author: story.author || "Anonymous",
    })
  }
}

export async function getStories() {
  try {
    // Ensure stories are migrated before retrieving
    if (typeof window !== "undefined") {
      migrateStoriesIfNeeded()
    }

    // If we already know the table doesn't exist, use localStorage directly
    if (useLocalStorageOnly) {
      return getStoriesFromLocalStorage()
    }

    // Try to get from Supabase first
    const { data, error } = await supabase
      .from("stories")
      .select("*")
      .eq("key", "bus-stop-stories")
      .order("created_at", { ascending: false })

    if (error) {
      // If the table doesn't exist, set the flag to use localStorage directly next time
      if (error.message && error.message.includes("does not exist")) {
        useLocalStorageOnly = true
        setUseLocalStorageFlag(true)
        // This is an expected error, so we don't need to log it
      } else {
        // Only log unexpected errors
        console.error("Error fetching stories from Supabase:", error)
      }

      // Fallback to localStorage
      return getStoriesFromLocalStorage()
    }

    // If we successfully got data from Supabase, return it
    if (data && data.length > 0) {
      return data
    }

    // If no data in Supabase, check localStorage as well
    // This helps during the transition period
    const localStories = getStoriesFromLocalStorage()
    return localStories
  } catch (error) {
    console.error("Error in getStories:", error)
    // Fallback to localStorage for any other errors
    return getStoriesFromLocalStorage()
  }
}
