import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/actions/auth"
import { redirect } from "next/navigation"
import { permissions } from "@/lib/utils/permissions"
import { ReportsView } from "@/components/reports/reports-view"

export default async function ReportsPage() {
  const user = await getCurrentUser()
  if (!user) redirect("/auth/login")

  if (!permissions.canViewReports(user.role)) {
    redirect("/dashboard")
  }

  const supabase = await createClient()

  // Fetch data for reports
  const [{ data: products }, { data: stockEntries }, { data: stockExits }, { data: requests }, { data: categories }] =
    await Promise.all([
      supabase.from("products").select("*").eq("is_active", true),
      supabase
        .from("stock_entries")
        .select("*, product:products(name, category_id)")
        .order("entry_date", { ascending: false }),
      supabase
        .from("stock_exits")
        .select("*, product:products(name, category_id)")
        .order("exit_date", { ascending: false }),
      supabase.from("stock_requests").select("*").order("created_at", { ascending: false }),
      supabase.from("categories").select("*"),
    ])

  return (
    <ReportsView
      products={products || []}
      stockEntries={stockEntries || []}
      stockExits={stockExits || []}
      requests={requests || []}
      categories={categories || []}
    />
  )
}
