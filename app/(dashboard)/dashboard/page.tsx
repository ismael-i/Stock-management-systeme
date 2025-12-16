import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/actions/auth"
import { redirect } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Package, Clock, DollarSign, AlertTriangle, ArrowUpRight, ArrowDownRight } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { DashboardCharts } from "@/components/dashboard/dashboard-charts"
import { RecentActivity } from "@/components/dashboard/recent-activity"
import { permissions } from "@/lib/utils/permissions"

export default async function DashboardPage() {
  const user = await getCurrentUser()
  if (!user) redirect("/auth/login")

  const supabase = await createClient()

  // Fetch dashboard stats
  const [
    { count: totalProducts },
    { count: pendingRequests },
    { data: products },
    { data: recentExits },
    { data: recentEntries },
  ] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }).eq("is_active", true),
    supabase.from("stock_requests").select("*", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("products").select("id, name, current_stock, unit_price, min_stock_level").eq("is_active", true),
    supabase.from("stock_exits").select("*, product:products(name)").order("created_at", { ascending: false }).limit(5),
    supabase
      .from("stock_entries")
      .select("*, product:products(name), supplier:suppliers(name)")
      .order("created_at", { ascending: false })
      .limit(5),
  ])

  // Calculate total stock value
  const totalValue = products?.reduce((sum, p) => sum + p.current_stock * (p.unit_price || 0), 0) || 0

  // Count low stock (products where current_stock <= min_stock_level)
  const lowStockCount = products?.filter((p) => p.current_stock <= (p.min_stock_level || 10)).length || 0

  const stats = [
    {
      title: "Total Produits",
      value: totalProducts || 0,
      icon: Package,
      color: "text-primary",
      bgColor: "bg-primary/10",
      trend: "+12%",
      trendUp: true,
    },
    {
      title: "Stock Faible",
      value: lowStockCount,
      icon: AlertTriangle,
      color: "text-warning",
      bgColor: "bg-warning/10",
      trend: "-3",
      trendUp: false,
      alert: lowStockCount > 0,
    },
    {
      title: "Demandes en Attente",
      value: pendingRequests || 0,
      icon: Clock,
      color: "text-info",
      bgColor: "bg-info/10",
      trend: "+2",
      trendUp: true,
    },
    {
      title: "Valeur du Stock",
      value: new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(totalValue),
      icon: DollarSign,
      color: "text-success",
      bgColor: "bg-success/10",
      trend: "+8%",
      trendUp: true,
    },
  ]

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Tableau de Bord</h1>
          <p className="text-muted-foreground">Vue d&apos;ensemble de votre gestion de stock</p>
        </div>
        <div className="flex gap-3">
          {permissions.canCreateStockEntry(user.role) && (
            <Link href="/stock/entries/new">
              <Button variant="outline">
                <ArrowDownRight className="w-4 h-4 mr-2" />
                Nouvelle Entrée
              </Button>
            </Link>
          )}
          <Link href="/requests/new">
            <Button>
              <ArrowUpRight className="w-4 h-4 mr-2" />
              Nouvelle Demande
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className={stat.alert ? "border-warning" : ""}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <span
                  className={`text-xs font-medium flex items-center gap-1 ${stat.trendUp ? "text-success" : "text-destructive"}`}
                >
                  {stat.trendUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  {stat.trend}
                </span>
              </div>
              <div className="mt-4">
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.title}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts and Activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <DashboardCharts />
        </div>
        <div>
          <RecentActivity entries={recentEntries || []} exits={recentExits || []} />
        </div>
      </div>
    </div>
  )
}
