import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const supabase = await createClient()

    // Vérifier que l'utilisateur actuel est admin
    const {
      data: { user: currentUser },
    } = await supabase.auth.getUser()

    if (!currentUser) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
    }

    const { data: profile } = await supabase.from("profiles").select("role").eq("id", currentUser.id).maybeSingle()

    if (!profile || profile.role !== "admin") {
      return NextResponse.json({ error: "Seuls les administrateurs peuvent créer des utilisateurs" }, { status: 403 })
    }

    const { email, password, fullName, role } = await request.json()

    // Validation
    if (!email || !password || !fullName || !role) {
      return NextResponse.json({ error: "Tous les champs sont requis" }, { status: 400 })
    }

    if (!["admin", "commercial", "gestionnaire"].includes(role)) {
      return NextResponse.json({ error: "Rôle invalide" }, { status: 400 })
    }

    // Créer l'utilisateur via Supabase Auth Admin API
    // Note: Cette méthode utilise signUp car nous n'avons pas accès au service_role ici
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || undefined,
        data: {
          full_name: fullName,
          role: role,
        },
      },
    })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    // Créer ou mettre à jour le profil
    if (data.user) {
      const { error: profileError } = await supabase.from("profiles").upsert({
        id: data.user.id,
        email: email,
        full_name: fullName,
        role: role,
      })

      if (profileError) {
        console.error("Erreur création profil:", profileError)
      }
    }

    return NextResponse.json({
      success: true,
      message: "Utilisateur créé avec succès",
      user: data.user,
    })
  } catch (error) {
    console.error("Erreur:", error)
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
  }
}
