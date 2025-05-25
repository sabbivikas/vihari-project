"use client"

import { createClient } from "@supabase/supabase-js"

// Create a singleton instance of the Supabase client to prevent multiple instances
let supabaseClient: ReturnType<typeof createClient> | null = null

// Initialize the Supabase client
const getSupabaseClient = () => {
  if (supabaseClient) return supabaseClient

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Supabase URL and anon key must be provided")
  }

  supabaseClient = createClient(supabaseUrl, supabaseAnonKey)
  return supabaseClient
}

// Get all stories from the database
export const getStories = async (): Promise<Story[]> => {
  try {
    const supabase = getSupabaseClient()

    const { data, error } = await supabase.from("stories").select("*").order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching stories:", error)
      throw error
    }

    return data || []
  } catch (error) {
    console.error("Error fetching stories from Supabase:", error)
    throw error
  }
}

// Add a new story to the database
export const addStory = async (story: Omit<Story, "id" | "created_at">): Promise<Story> => {
  try {
    const supabase = getSupabaseClient()

    const { data, error } = await supabase.from("stories").insert([story]).select().single()

    if (error) {
      console.error("Error adding story:", error)
      throw error
    }

    return data as Story
  } catch (error) {
    console.error("Error adding story to Supabase:", error)
    throw error
  }
}

// Get stories by author
export const getStoriesByAuthor = async (author: string): Promise<Story[]> => {
  try {
    const supabase = getSupabaseClient()

    const { data, error } = await supabase
      .from("stories")
      .select("*")
      .eq("author", author)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching stories by author:", error)
      throw error
    }

    return data || []
  } catch (error) {
    console.error("Error fetching stories by author from Supabase:", error)
    throw error
  }
}

// Search stories by title or content
export const searchStories = async (query: string): Promise<Story[]> => {
  try {
    const supabase = getSupabaseClient()

    const { data, error } = await supabase
      .from("stories")
      .select("*")
      .or(`title.ilike.%${query}%,content.ilike.%${query}%`)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error searching stories:", error)
      throw error
    }

    return data || []
  } catch (error) {
    console.error("Error searching stories from Supabase:", error)
    throw error
  }
}

// Define the Story type to match the database schema
export interface Story {
  id: string
  title: string
  content: string
  author: string
  created_at: string
}
