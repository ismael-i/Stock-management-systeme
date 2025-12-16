"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AlertTriangle, Package, Clock, CheckCircle, Bell } from "lucide-react"
import type { StockAlert } from "@/types/database"
import Link from "next/link"

interface AlertsViewProps {
  alerts: StockAlert[]
}

const alertTypeConfig = {
  low_stock: {
    label: "Stock Faible",
    color: "bg-warning/10 text-warning border-warning",
    icon: AlertTriangle,
  },
  out_of_stock: {
    label: "Rupture de Stock",
    color: "bg-destructive/10 text-destructive border-destructive",
    icon: Package,
  },
  expiring_soon: {
    label: "Expiration Proche",
    color: "bg-orange-100 text-orange-800 border-orange-300",
    icon: Clock,
  },
}

export function AlertsView({ alerts }: AlertsViewProps) {
  const router = useRouter()
  const [filter, setFilter] = useState<string>("all")

  const unreadAlerts = alerts.filter((a) => !a.is_read)
  const readAlerts = alerts.filter((a) => a.is_read)

  const filteredUnread = filter === "all" ? unreadAlerts : unreadAlerts.filter((a) => a.alert_type === filter)

  const filteredRead = filter === "all" ? readAlerts : readAlerts.filter((a) => a.alert_type === filter)

  const markAsRead = async (alertId: string) => {
    const supabase = createClient()
    await supabase.from("stock_alerts").update({ is_read: true }).eq("id", alertId)
    router.refresh()
  }

  const markAllAsRead = async () => {
    const supabase = createClient()
    await supabase.from("stock_alerts").update({ is_read: true }).eq("is_read", false)
    router.refresh()
  }

  const resolveAlert = async (alertId: string) => {
    const supabase = createClient()
    await supabase
      .from("stock_alerts")
      .update({ resolved_at: new Date().toISOString(), is_read: true })
      .eq("id", alertId)
    router.refresh()
  }

  const AlertCard = ({ alert, showActions = true }: { alert: StockAlert; showActions?: boolean }) => {
    const config = alertTypeConfig[alert.alert_type]
    const Icon = config.icon
    const product = alert.product as
      | { id: string; name: string; sku: string; current_stock: number; min_stock_level: number }
      | undefined

    return (
      <Card className={`border ${!alert.is_read ? config.color : "border-border"}`}>
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${config.color.split(" ")[0]}`}>
                <Icon className={`w-5 h-5 ${config.color.split(" ")[1]}`} />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className={config.color}>
                    {config.label}
                  </Badge>
                  {!alert.is_read && <span className="w-2 h-2 bg-primary rounded-full" />}
                </div>
                <p className="font-medium text-foreground">{alert.message}</p>
                {product && (
                  <Link href={`/products/${product.id}`} className="text-sm text-primary hover:underline">
                    {product.name} ({product.sku})
                  </Link>
                )}
                <p className="text-xs text-muted-foreground">
                  {new Date(alert.created_at).toLocaleDateString("fr-FR", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
            {showActions && !alert.resolved_at && (
              <div className="flex items-center gap-2">
                {!alert.is_read && (
                  <Button variant="ghost" size="sm" onClick={() => markAsRead(alert.id)}>
                    <CheckCircle className="w-4 h-4" />
                  </Button>
                )}
                <Button variant="outline" size="sm" onClick={() => resolveAlert(alert.id)}>
                  Résoudre
                </Button>
              </div>
            )}
            {alert.resolved_at && (
              <Badge variant="secondary" className="bg-success/10 text-success">
                Résolu
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Alertes</h1>
          <p className="text-muted-foreground">{unreadAlerts.length} alerte(s) non lue(s)</p>
        </div>
        <div className="flex items-center gap-4">
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Filtrer par type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes les alertes</SelectItem>
              <SelectItem value="low_stock">Stock faible</SelectItem>
              <SelectItem value="out_of_stock">Rupture</SelectItem>
              <SelectItem value="expiring_soon">Expiration</SelectItem>
            </SelectContent>
          </Select>
          {unreadAlerts.length > 0 && (
            <Button variant="outline" onClick={markAllAsRead}>
              <CheckCircle className="w-4 h-4 mr-2" />
              Tout marquer lu
            </Button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-destructive/10">
              <Package className="w-6 h-6 text-destructive" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {alerts.filter((a) => a.alert_type === "out_of_stock" && !a.resolved_at).length}
              </p>
              <p className="text-sm text-muted-foreground">Ruptures de stock</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-warning/10">
              <AlertTriangle className="w-6 h-6 text-warning" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {alerts.filter((a) => a.alert_type === "low_stock" && !a.resolved_at).length}
              </p>
              <p className="text-sm text-muted-foreground">Stocks faibles</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-success/10">
              <CheckCircle className="w-6 h-6 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold">{alerts.filter((a) => a.resolved_at).length}</p>
              <p className="text-sm text-muted-foreground">Alertes résolues</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alerts Tabs */}
      <Tabs defaultValue="unread">
        <TabsList>
          <TabsTrigger value="unread" className="gap-2">
            <Bell className="w-4 h-4" />
            Non lues ({filteredUnread.length})
          </TabsTrigger>
          <TabsTrigger value="read" className="gap-2">
            <CheckCircle className="w-4 h-4" />
            Historique ({filteredRead.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="unread" className="mt-4 space-y-4">
          {filteredUnread.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Aucune alerte non lue</p>
              </CardContent>
            </Card>
          ) : (
            filteredUnread.map((alert) => <AlertCard key={alert.id} alert={alert} />)
          )}
        </TabsContent>

        <TabsContent value="read" className="mt-4 space-y-4">
          {filteredRead.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <CheckCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Aucune alerte dans l&apos;historique</p>
              </CardContent>
            </Card>
          ) : (
            filteredRead.map((alert) => <AlertCard key={alert.id} alert={alert} showActions={false} />)
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
