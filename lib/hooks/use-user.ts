"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { User, UserRole } from "@/types/database"

interface UserState {
  user: User | null
  role: UserRole | null
  loading: boolean
  error: Error | null
}

export function useUser() {
  const [state, setState] = useState<UserState>({
    user: null,
    role: null,
    loading: true,
    error: null,
  })

  useEffect(() => {
    const supabase = createClient()

    async function getUser() {
      try {
        const {
          data: { user: authUser },
          error: authError,
        } = await supabase.auth.getUser()

        if (authError) throw authError
        if (!authUser) {
          setState({ user: null, role: null, loading: false, error: null })
          return
        }

        const { data: userData, error: userError } = await supabase
          .from("users")
          .select("*")
          .eq("id", authUser.id)
          .single()

        if (userError) throw userError

        setState({
          user: userData as User,
          role: userData?.role as UserRole,
          loading: false,
          error: null,
        })
      } catch (error) {
        setState({
          user: null,
          role: null,
          loading: false,
          error: error as Error,
        })
      }
    }

    getUser()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event) => {
      if (event === "SIGNED_OUT") {
        setState({ user: null, role: null, loading: false, error: null })
      } else if (event === "SIGNED_IN") {
        getUser()
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  return state
}
