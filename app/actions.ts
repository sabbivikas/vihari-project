"use server"

import { createClient } from "@supabase/supabase-js"

// Initialize Supabase client with server-side credentials
const supabaseUrl = process.env.SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
const supabase = createClient(supabaseUrl, supabaseServiceKey)

export async function setupDatabase() {
  try {
    // Check if the stories table exists by attempting to query it
    const { error: checkError } = await supabase.from("stories").select("id").limit(1)

    // If the table doesn't exist, we'll just use localStorage
    if (checkError && checkError.message.includes("does not exist")) {
      // This is an expected error, so we don't need to log it
      return { success: false, useLocalStorage: true }
    } else if (checkError) {
      // Only log unexpected errors
      console.error("Error checking if stories table exists:", checkError)
      return { success: false, error: checkError }
    }

    return { success: true }
  } catch (error) {
    console.error("Error in setupDatabase:", error)
    // Silently fail - we'll fall back to localStorage
    return { success: false, error }
  }
}
