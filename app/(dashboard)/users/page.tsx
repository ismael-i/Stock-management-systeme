import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/actions/auth"
import { redirect } from "next/navigation"
import { permissions } from "@/lib/utils/permissions"
import { UsersTable } from "@/components/users/users-table"
import { Button } from "@/components/ui/button"
import { UserPlus } from "lucide-react"
import Link from "next/link"

export default async function UsersPage() {
  const user = await getCurrentUser()
  if (!user) redirect("/auth/login")

  if (!permissions.canViewUsers(user.role)) {
    redirect("/dashboard")
  }

  const supabase = await createClient()

  const { data: users } = await supabase.from("profiles").select("*").order("created_at", { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Gestion des Utilisateurs</h1>
          <p className="text-muted-foreground">Gérez les comptes et les permissions</p>
        </div>
        <Link href="/users/new">
          <Button>
            <UserPlus className="w-4 h-4 mr-2" />
            Créer un utilisateur
          </Button>
        </Link>
      </div>

      <UsersTable users={users || []} currentUserId={user.id} />
    </div>
  )
}
