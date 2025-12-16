import { getCurrentUser } from "@/lib/actions/auth"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { StockEntryForm } from "@/components/stock/stock-entry-form"
import { permissions } from "@/lib/utils/permissions"

export default async function NewStockEntryPage() {
  const user = await getCurrentUser()
  if (!user) redirect("/auth/login")

  if (!permissions.canCreateStockEntry(user.role)) {
    redirect("/stock/entries")
  }

  const supabase = await createClient()

  const [{ data: products }, { data: suppliers }] = await Promise.all([
    supabase.from("products").select("id, name, sku").eq("is_active", true).order("name"),
    supabase.from("suppliers").select("id, name").order("name"),
  ])

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Nouvelle Entrée de Stock</h1>
        <p className="text-muted-foreground">Enregistrez une réception de marchandise</p>
      </div>

      <StockEntryForm products={products || []} suppliers={suppliers || []} userId={user.id} />
    </div>
  )
}
