"use client"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { MoreHorizontal, Search, Edit, Trash2, Eye, AlertTriangle } from "lucide-react"
import type { Product, Category, UserRole } from "@/types/database"
import { permissions } from "@/lib/utils/permissions"
import Link from "next/link"

interface ProductsTableProps {
  products: (Product & { category?: Category })[]
  categories: Category[]
  userRole: UserRole
}

export function ProductsTable({ products, categories, userRole }: ProductsTableProps) {
  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [stockFilter, setStockFilter] = useState<string>("all")

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.sku.toLowerCase().includes(search.toLowerCase())

    const matchesCategory = categoryFilter === "all" || product.category_id === categoryFilter

    const matchesStock =
      stockFilter === "all" ||
      (stockFilter === "low" && product.current_stock <= product.min_stock_level) ||
      (stockFilter === "out" && product.current_stock === 0) ||
      (stockFilter === "ok" && product.current_stock > product.min_stock_level)

    return matchesSearch && matchesCategory && matchesStock
  })

  const getStockStatus = (product: Product) => {
    if (product.current_stock === 0) {
      return { label: "Rupture", variant: "destructive" as const }
    }
    if (product.current_stock <= product.min_stock_level) {
      return { label: "Faible", variant: "warning" as const }
    }
    return { label: "OK", variant: "success" as const }
  }

  return (
    <Card>
      <CardContent className="p-6">
        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher par nom ou SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full md:w-[200px]">
              <SelectValue placeholder="Catégorie" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes les catégories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={stockFilter} onValueChange={setStockFilter}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="État du stock" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les états</SelectItem>
              <SelectItem value="ok">Stock OK</SelectItem>
              <SelectItem value="low">Stock faible</SelectItem>
              <SelectItem value="out">Rupture</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>SKU</TableHead>
                <TableHead>Produit</TableHead>
                <TableHead>Catégorie</TableHead>
                <TableHead className="text-right">Stock</TableHead>
                <TableHead className="text-right">Prix Unit.</TableHead>
                <TableHead>État</TableHead>
                <TableHead className="w-[70px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    Aucun produit trouvé
                  </TableCell>
                </TableRow>
              ) : (
                filteredProducts.map((product) => {
                  const status = getStockStatus(product)
                  return (
                    <TableRow key={product.id}>
                      <TableCell className="font-mono text-sm">{product.sku}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {product.current_stock <= product.min_stock_level && (
                            <AlertTriangle className="w-4 h-4 text-warning" />
                          )}
                          <span className="font-medium">{product.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{product.category?.name || "-"}</TableCell>
                      <TableCell className="text-right font-medium">
                        {product.current_stock} {product.unit}
                      </TableCell>
                      <TableCell className="text-right">
                        {new Intl.NumberFormat("fr-FR", {
                          style: "currency",
                          currency: "EUR",
                        }).format(product.unit_price)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            status.variant === "success"
                              ? "default"
                              : status.variant === "warning"
                                ? "secondary"
                                : "destructive"
                          }
                          className={
                            status.variant === "success"
                              ? "bg-success/10 text-success hover:bg-success/20"
                              : status.variant === "warning"
                                ? "bg-warning/10 text-warning hover:bg-warning/20"
                                : ""
                          }
                        >
                          {status.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link href={`/products/${product.id}`} className="flex items-center gap-2">
                                <Eye className="w-4 h-4" />
                                Voir détails
                              </Link>
                            </DropdownMenuItem>
                            {permissions.canUpdateProduct(userRole) && (
                              <DropdownMenuItem asChild>
                                <Link href={`/products/${product.id}/edit`} className="flex items-center gap-2">
                                  <Edit className="w-4 h-4" />
                                  Modifier
                                </Link>
                              </DropdownMenuItem>
                            )}
                            {permissions.canDeleteProduct(userRole) && (
                              <DropdownMenuItem className="text-destructive focus:text-destructive">
                                <Trash2 className="w-4 h-4 mr-2" />
                                Supprimer
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>

        {/* Summary */}
        <div className="mt-4 text-sm text-muted-foreground">
          {filteredProducts.length} produit(s) affiché(s) sur {products.length}
        </div>
      </CardContent>
    </Card>
  )
}
