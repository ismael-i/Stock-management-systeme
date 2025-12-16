import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/actions/auth"
import { redirect } from "next/navigation"
import { StockEntriesTable } from "@/components/stock/stock-entries-table"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"
import { permissions } from "@/lib/utils/permissions"

export default async function StockEntriesPage() {
  const user = await getCurrentUser()
  if (!user) redirect("/auth/login")

  const supabase = await createClient()

  const { data: entries } = await supabase
    .from("stock_entries")
    .select("*, product:products(id, name, sku), supplier:suppliers(id, name), creator:profiles(id, full_name)")
    .order("created_at", { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Entrées de Stock</h1>
          <p className="text-muted-foreground">Historique des réceptions de marchandises</p>
        </div>
        {permissions.canCreateStockEntry(user.role) && (
          <Link href="/stock/entries/new">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Nouvelle Entrée
            </Button>
          </Link>
        )}
      </div>

      <StockEntriesTable entries={entries || []} />
    </div>
  )
}
