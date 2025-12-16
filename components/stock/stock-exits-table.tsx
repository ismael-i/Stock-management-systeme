"use client"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Search, Package, Calendar, FileText } from "lucide-react"
import type { StockExit } from "@/types/database"
import Link from "next/link"

interface StockExitsTableProps {
  exits: StockExit[]
}

export function StockExitsTable({ exits }: StockExitsTableProps) {
  const [search, setSearch] = useState("")

  const filteredExits = exits.filter((exit) => {
    const product = exit.product as { name: string; sku: string } | undefined
    const request = exit.request as { request_number: string } | undefined
    return (
      product?.name?.toLowerCase().includes(search.toLowerCase()) ||
      product?.sku?.toLowerCase().includes(search.toLowerCase()) ||
      request?.request_number?.toLowerCase().includes(search.toLowerCase())
    )
  })

  return (
    <Card>
      <CardContent className="p-6">
        <div className="relative max-w-md mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher par produit ou n° demande..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Date</TableHead>
                <TableHead>Produit</TableHead>
                <TableHead>N° Demande</TableHead>
                <TableHead className="text-right">Quantité</TableHead>
                <TableHead>Confirmé par</TableHead>
                <TableHead>Notes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredExits.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Aucune sortie trouvée
                  </TableCell>
                </TableRow>
              ) : (
                filteredExits.map((exit) => {
                  const product = exit.product as { name: string; sku: string } | undefined
                  const request = exit.request as { id: string; request_number: string } | undefined
                  const confirmer = exit.confirmer as { full_name: string } | undefined

                  return (
                    <TableRow key={exit.id}>
                      <TableCell>
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          {new Date(exit.exit_date).toLocaleDateString("fr-FR")}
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
                        {request ? (
                          <Link href={`/requests/${request.id}`}>
                            <Badge variant="outline" className="cursor-pointer hover:bg-muted">
                              <FileText className="w-3 h-3 mr-1" />
                              {request.request_number}
                            </Badge>
                          </Link>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right font-medium text-destructive">-{exit.quantity}</TableCell>
                      <TableCell className="text-muted-foreground">{confirmer?.full_name || "-"}</TableCell>
                      <TableCell className="text-muted-foreground max-w-[200px] truncate">
                        {exit.notes || "-"}
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>

        <div className="mt-4 text-sm text-muted-foreground">{filteredExits.length} sortie(s) affichée(s)</div>
      </CardContent>
    </Card>
  )
}
