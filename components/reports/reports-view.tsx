"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, Package, DollarSign, ArrowDownToLine, ArrowUpFromLine } from "lucide-react"
import type { Product, StockEntry, StockExit, StockRequest, Category } from "@/types/database"

interface ReportsViewProps {
  products: Product[]
  stockEntries: StockEntry[]
  stockExits: StockExit[]
  requests: StockRequest[]
  categories: Category[]
}

const COLORS = ["#0f766e", "#14b8a6", "#5eead4", "#99f6e4", "#ccfbf1"]

export function ReportsView({ products, stockEntries, stockExits, requests, categories }: ReportsViewProps) {
  const [period, setPeriod] = useState("30")

  // Filter data by period
  const daysAgo = Number.parseInt(period)
  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() - daysAgo)

  const filteredEntries = stockEntries.filter((e) => new Date(e.entry_date) >= cutoffDate)
  const filteredExits = stockExits.filter((e) => new Date(e.exit_date) >= cutoffDate)
  const filteredRequests = requests.filter((r) => new Date(r.created_at) >= cutoffDate)

  // Calculate stats
  const totalEntryQty = filteredEntries.reduce((sum, e) => sum + e.quantity, 0)
  const totalExitQty = filteredExits.reduce((sum, e) => sum + e.quantity, 0)
  const totalStockValue = products.reduce((sum, p) => sum + p.current_stock * p.unit_price, 0)
  const lowStockProducts = products.filter((p) => p.current_stock <= p.min_stock_level)

  // Monthly movement data
  const getMonthlyData = () => {
    const months: Record<string, { entries: number; exits: number }> = {}

    filteredEntries.forEach((entry) => {
      const month = new Date(entry.entry_date).toLocaleDateString("fr-FR", { month: "short" })
      if (!months[month]) months[month] = { entries: 0, exits: 0 }
      months[month].entries += entry.quantity
    })

    filteredExits.forEach((exit) => {
      const month = new Date(exit.exit_date).toLocaleDateString("fr-FR", { month: "short" })
      if (!months[month]) months[month] = { entries: 0, exits: 0 }
      months[month].exits += exit.quantity
    })

    return Object.entries(months).map(([month, data]) => ({
      month,
      ...data,
    }))
  }

  // Category distribution
  const getCategoryData = () => {
    const categoryStock: Record<string, number> = {}

    products.forEach((product) => {
      const category = categories.find((c) => c.id === product.category_id)
      const name = category?.name || "Non classé"
      if (!categoryStock[name]) categoryStock[name] = 0
      categoryStock[name] += product.current_stock * product.unit_price
    })

    return Object.entries(categoryStock)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
  }

  // Top consumed products
  const getTopProducts = () => {
    const productExits: Record<string, { name: string; quantity: number }> = {}

    filteredExits.forEach((exit) => {
      const product = exit.product as { name: string } | undefined
      if (product) {
        if (!productExits[exit.product_id]) {
          productExits[exit.product_id] = { name: product.name, quantity: 0 }
        }
        productExits[exit.product_id].quantity += exit.quantity
      }
    })

    return Object.values(productExits)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10)
  }

  // Request status distribution
  const getRequestStats = () => {
    const stats = {
      pending: 0,
      approved: 0,
      rejected: 0,
      processing: 0,
      completed: 0,
      cancelled: 0,
    }

    filteredRequests.forEach((r) => {
      stats[r.status]++
    })

    return Object.entries(stats).map(([status, count]) => ({
      status,
      count,
    }))
  }

  const monthlyData = getMonthlyData()
  const categoryData = getCategoryData()
  const topProducts = getTopProducts()
  const requestStats = getRequestStats()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Rapports & Statistiques</h1>
          <p className="text-muted-foreground">Analyse détaillée de votre gestion de stock</p>
        </div>
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">7 derniers jours</SelectItem>
            <SelectItem value="30">30 derniers jours</SelectItem>
            <SelectItem value="90">3 derniers mois</SelectItem>
            <SelectItem value="365">12 derniers mois</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="p-2 rounded-lg bg-success/10">
                <ArrowDownToLine className="w-5 h-5 text-success" />
              </div>
              <TrendingUp className="w-4 h-4 text-success" />
            </div>
            <div className="mt-4">
              <p className="text-2xl font-bold text-foreground">{totalEntryQty}</p>
              <p className="text-sm text-muted-foreground">Entrées totales</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="p-2 rounded-lg bg-warning/10">
                <ArrowUpFromLine className="w-5 h-5 text-warning" />
              </div>
              <TrendingDown className="w-4 h-4 text-warning" />
            </div>
            <div className="mt-4">
              <p className="text-2xl font-bold text-foreground">{totalExitQty}</p>
              <p className="text-sm text-muted-foreground">Sorties totales</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="p-2 rounded-lg bg-primary/10">
                <DollarSign className="w-5 h-5 text-primary" />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-2xl font-bold text-foreground">
                {new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(totalStockValue)}
              </p>
              <p className="text-sm text-muted-foreground">Valeur du stock</p>
            </div>
          </CardContent>
        </Card>

        <Card className={lowStockProducts.length > 0 ? "border-warning" : ""}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="p-2 rounded-lg bg-destructive/10">
                <Package className="w-5 h-5 text-destructive" />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-2xl font-bold text-foreground">{lowStockProducts.length}</p>
              <p className="text-sm text-muted-foreground">Produits en alerte</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <Tabs defaultValue="movements" className="space-y-4">
        <TabsList>
          <TabsTrigger value="movements">Mouvements</TabsTrigger>
          <TabsTrigger value="categories">Par Catégorie</TabsTrigger>
          <TabsTrigger value="products">Top Produits</TabsTrigger>
          <TabsTrigger value="requests">Demandes</TabsTrigger>
        </TabsList>

        <TabsContent value="movements">
          <Card>
            <CardHeader>
              <CardTitle>Évolution des Mouvements</CardTitle>
              <CardDescription>Entrées et sorties de stock sur la période</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Legend />
                    <Bar dataKey="entries" name="Entrées" fill="#0f766e" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="exits" name="Sorties" fill="#14b8a6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="categories">
          <Card>
            <CardHeader>
              <CardTitle>Répartition par Catégorie</CardTitle>
              <CardDescription>Valeur du stock par catégorie de produits</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      outerRadius={150}
                      dataKey="value"
                      label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    >
                      {categoryData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) =>
                        new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(value)
                      }
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="products">
          <Card>
            <CardHeader>
              <CardTitle>Produits les Plus Consommés</CardTitle>
              <CardDescription>Top 10 des produits avec le plus de sorties</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topProducts} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" width={150} tick={{ fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Bar dataKey="quantity" name="Quantité sortie" fill="#0f766e" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="requests">
          <Card>
            <CardHeader>
              <CardTitle>Statut des Demandes</CardTitle>
              <CardDescription>Répartition des demandes par statut</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={requestStats.filter((s) => s.count > 0)}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        dataKey="count"
                        label={({ status, count }) => `${count}`}
                      >
                        {requestStats.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3">
                  {requestStats.map((stat, index) => (
                    <div key={stat.status} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        />
                        <span className="capitalize">{stat.status}</span>
                      </div>
                      <Badge variant="secondary">{stat.count}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Low Stock Alert Table */}
      {lowStockProducts.length > 0 && (
        <Card className="border-warning">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-warning">
              <Package className="w-5 h-5" />
              Produits en Stock Faible
            </CardTitle>
            <CardDescription>Ces produits nécessitent un réapprovisionnement</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produit</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead className="text-right">Stock Actuel</TableHead>
                  <TableHead className="text-right">Seuil Min.</TableHead>
                  <TableHead>État</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lowStockProducts.slice(0, 5).map((product) => (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell className="font-mono text-sm">{product.sku}</TableCell>
                    <TableCell className="text-right">{product.current_stock}</TableCell>
                    <TableCell className="text-right">{product.min_stock_level}</TableCell>
                    <TableCell>
                      <Badge
                        variant={product.current_stock === 0 ? "destructive" : "secondary"}
                        className={product.current_stock === 0 ? "" : "bg-warning/10 text-warning"}
                      >
                        {product.current_stock === 0 ? "Rupture" : "Faible"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
