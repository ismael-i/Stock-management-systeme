import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/actions/auth"
import { CreateUserForm } from "@/components/users/create-user-form"

export default async function NewUserPage() {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Seuls les admins peuvent créer des utilisateurs
  if (user.role !== "admin") {
    redirect("/dashboard")
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Créer un utilisateur</h1>
        <p className="text-muted-foreground">Ajoutez un nouveau commercial ou gestionnaire de stock à la plateforme.</p>
      </div>
      <CreateUserForm />
    </div>
  )
}
