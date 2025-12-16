"use server"

import { createClient } from "@/lib/supabase/server"
import type { Profile } from "@/types/database"

export async function getCurrentUser(): Promise<Profile | null> {
  try {
    const supabase = await createClient()

    let user
    try {
      const { data, error: authError } = await supabase.auth.getUser()
      if (authError || !data?.user) {
        return null
      }
      user = data.user
    } catch (fetchError) {
      console.error("[v0] Auth fetch error:", fetchError)
      return null
    }

    const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle()

    if (profile) {
      return profile as Profile
    }

    // Create profile if it doesn't exist (for new users after email confirmation)
    const newProfile = {
      id: user.id,
      email: user.email!,
      full_name: user.user_metadata?.full_name || user.email?.split("@")[0] || "Utilisateur",
      role: user.user_metadata?.role || "commercial",
    }

    const { data: createdProfile, error: createError } = await supabase
      .from("profiles")
      .insert(newProfile)
      .select()
      .maybeSingle()

    if (createError) {
      console.error("[v0] Error creating profile:", createError)
      return {
        ...newProfile,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      } as Profile
    }

    return createdProfile as Profile
  } catch (error) {
    console.error("[v0] getCurrentUser error:", error)
    return null
  }
}
