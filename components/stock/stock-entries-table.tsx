"use client"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Search, Package, Building2, Calendar } from "lucide-react"
import type { StockEntry } from "@/types/database"

interface StockEntriesTableProps {
  entries: StockEntry[]
}

export function StockEntriesTable({ entries }: StockEntriesTableProps) {
  const [search, setSearch] = useState("")

  const filteredEntries = entries.filter((entry) => {
    const product = entry.product as { name: string; sku: string } | undefined
    return (
      product?.name?.toLowerCase().includes(search.toLowerCase()) ||
      product?.sku?.toLowerCase().includes(search.toLowerCase()) ||
      entry.lot_number?.toLowerCase().includes(search.toLowerCase())
    )
  })

  return (
    <Card>
      <CardContent className="p-6">
        {/* Search */}
        <div className="relative max-w-md mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher par produit, SKU ou lot..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Table */}
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Date</TableHead>
                <TableHead>Produit</TableHead>
                <TableHead>Fournisseur</TableHead>
                <TableHead>N° Lot</TableHead>
                <TableHead className="text-right">Quantité</TableHead>
                <TableHead className="text-right">Coût Unit.</TableHead>
                <TableHead>Créé par</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEntries.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    Aucune entrée trouvée
                  </TableCell>
                </TableRow>
              ) : (
                filteredEntries.map((entry) => {
                  const product = entry.product as { name: string; sku: string } | undefined
                  const supplier = entry.supplier as { name: string } | undefined
                  const creator = entry.creator as { full_name: string } | undefined

                  return (
                    <TableRow key={entry.id}>
                      <TableCell>
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          {new Date(entry.entry_date).toLocaleDateString("fr-FR")}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Package className="w-4 h-4 text-muted-foreground" />
                          <div>
                            <p className="font-medium">{product?.name}</p>
                            <p className="text-xs text-muted-foreground">{product?.sku}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {supplier ? (
                          <div className="flex items-center gap-2">
                            <Building2 className="w-4 h-4 text-muted-foreground" />
                            {supplier.name}
                          </div>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {entry.lot_number ? (
                          <Badge variant="outline">{entry.lot_number}</Badge>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right font-medium text-success">+{entry.quantity}</TableCell>
                      <TableCell className="text-right">
                        {entry.unit_cost
                          ? new Intl.NumberFormat("fr-FR", {
                              style: "currency",
                              currency: "EUR",
                            }).format(entry.unit_cost)
                          : "-"}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{creator?.full_name || "-"}</TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>

        <div className="mt-4 text-sm text-muted-foreground">{filteredEntries.length} entrée(s) affichée(s)</div>
      </CardContent>
    </Card>
  )
}
