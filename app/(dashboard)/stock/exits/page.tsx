import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/actions/auth"
import { redirect } from "next/navigation"
import { StockExitsTable } from "@/components/stock/stock-exits-table"

export default async function StockExitsPage() {
  const user = await getCurrentUser()
  if (!user) redirect("/auth/login")

  const supabase = await createClient()

  const { data: exits } = await supabase
    .from("stock_exits")
    .select(
      "*, product:products(id, name, sku), request:stock_requests(id, request_number), confirmer:profiles(id, full_name)",
    )
    .order("created_at", { ascending: false })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Sorties de Stock</h1>
        <p className="text-muted-foreground">Historique des sorties de marchandises</p>
      </div>

      <StockExitsTable exits={exits || []} />
    </div>
  )
}
