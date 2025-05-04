import { supabase } from "./supabase"
import { saveStoryToLocalStorage, getStoriesFromLocalStorage } from "./local-storage"

export interface Story {
  id?: string
  title: string
  content: string
  author: string
  created_at?: string
}

// Flag to track if we should use localStorage directly
let useLocalStorageOnly = false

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
          key: "chapter-1-stories",
        },
      ])
      .select()

    if (error) {
      // If the table doesn't exist, set the flag to use localStorage directly next time
      if (error.message && error.message.includes("does not exist")) {
        useLocalStorageOnly = true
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
    // If we already know the table doesn't exist, use localStorage directly
    if (useLocalStorageOnly) {
      return getStoriesFromLocalStorage()
    }

    // Try to get from Supabase first
    const { data, error } = await supabase
      .from("stories")
      .select("*")
      .eq("key", "chapter-1-stories")
      .order("created_at", { ascending: false })

    if (error) {
      // If the table doesn't exist, set the flag to use localStorage directly next time
      if (error.message && error.message.includes("does not exist")) {
        useLocalStorageOnly = true
        // This is an expected error, so we don't need to log it
      } else {
        // Only log unexpected errors
        console.error("Error fetching stories from Supabase:", error)
      }

      // Fallback to localStorage
      return getStoriesFromLocalStorage()
    }

    return data || []
  } catch (error) {
    // Fallback to localStorage for any other errors
    return getStoriesFromLocalStorage()
  }
}
