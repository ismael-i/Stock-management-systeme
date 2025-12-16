import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/actions/auth"
import { redirect } from "next/navigation"
import { permissions } from "@/lib/utils/permissions"
import { AlertsView } from "@/components/alerts/alerts-view"

export default async function AlertsPage() {
  const user = await getCurrentUser()
  if (!user) redirect("/auth/login")

  if (!permissions.canViewAlerts(user.role)) {
    redirect("/dashboard")
  }

  const supabase = await createClient()

  const { data: alerts } = await supabase
    .from("stock_alerts")
    .select("*, product:products(id, name, sku, current_stock, min_stock_level)")
    .order("created_at", { ascending: false })

  return <AlertsView alerts={alerts || []} />
}
