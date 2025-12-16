import { getCurrentUser } from "@/lib/actions/auth"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { NewRequestForm } from "@/components/requests/new-request-form"

export default async function NewRequestPage() {
  const user = await getCurrentUser()
  if (!user) redirect("/auth/login")

  let products = []
  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from("products")
      .select("id, name, sku, current_stock, unit")
      .eq("is_active", true)
      .gt("current_stock", 0)
      .order("name")

    products = data || []
  } catch (error) {
    console.error("[v0] Error fetching products:", error)
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Nouvelle Demande de Sortie</h1>
        <p className="text-muted-foreground">Créez une demande pour obtenir des produits du stock</p>
      </div>

      <NewRequestForm products={products} userId={user.id} />
    </div>
  )
}
