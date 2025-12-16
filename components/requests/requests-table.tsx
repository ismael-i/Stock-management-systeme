"use client"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { MoreHorizontal, Search, Eye, CheckCircle, XCircle, Package, Clock, Truck, AlertCircle } from "lucide-react"
import type { StockRequest, UserRole } from "@/types/database"
import { permissions } from "@/lib/utils/permissions"
import Link from "next/link"

interface RequestsTableProps {
  requests: StockRequest[]
  userRole: UserRole
  userId: string
}

const statusConfig = {
  pending: { label: "En attente", color: "bg-yellow-100 text-yellow-800", icon: Clock },
  approved: { label: "Validée", color: "bg-blue-100 text-blue-800", icon: CheckCircle },
  rejected: { label: "Rejetée", color: "bg-red-100 text-red-800", icon: XCircle },
  processing: { label: "En préparation", color: "bg-purple-100 text-purple-800", icon: Package },
  completed: { label: "Livrée", color: "bg-green-100 text-green-800", icon: Truck },
  cancelled: { label: "Annulée", color: "bg-gray-100 text-gray-800", icon: AlertCircle },
}

const priorityConfig = {
  low: { label: "Basse", color: "bg-gray-100 text-gray-700" },
  normal: { label: "Normale", color: "bg-blue-100 text-blue-700" },
  high: { label: "Haute", color: "bg-orange-100 text-orange-700" },
  urgent: { label: "Urgente", color: "bg-red-100 text-red-700" },
}

export function RequestsTable({ requests, userRole, userId }: RequestsTableProps) {
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")

  const filteredRequests = requests.filter((request) => {
    const requester = request.requester as { full_name: string } | undefined
    const matchesSearch =
      request.request_number.toLowerCase().includes(search.toLowerCase()) ||
      requester?.full_name?.toLowerCase().includes(search.toLowerCase())

    const matchesStatus = statusFilter === "all" || request.status === statusFilter

    return matchesSearch && matchesStatus
  })

  return (
    <Card>
      <CardContent className="p-6">
        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher par n° ou demandeur..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-[200px]">
              <SelectValue placeholder="Statut" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les statuts</SelectItem>
              <SelectItem value="pending">En attente</SelectItem>
              <SelectItem value="approved">Validée</SelectItem>
              <SelectItem value="rejected">Rejetée</SelectItem>
              <SelectItem value="processing">En préparation</SelectItem>
              <SelectItem value="completed">Livrée</SelectItem>
              <SelectItem value="cancelled">Annulée</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>N° Demande</TableHead>
                <TableHead>Demandeur</TableHead>
                <TableHead>Articles</TableHead>
                <TableHead>Priorité</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="w-[70px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRequests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    Aucune demande trouvée
                  </TableCell>
                </TableRow>
              ) : (
                filteredRequests.map((request) => {
                  const requester = request.requester as { full_name: string } | undefined
                  const status = statusConfig[request.status]
                  const priority = priorityConfig[request.priority]
                  const StatusIcon = status.icon
                  const itemCount = request.items?.length || 0

                  return (
                    <TableRow key={request.id}>
                      <TableCell>
                        <Link
                          href={`/requests/${request.id}`}
                          className="font-mono text-sm font-medium text-primary hover:underline"
                        >
                          {request.request_number}
                        </Link>
                      </TableCell>
                      <TableCell className="font-medium">{requester?.full_name || "-"}</TableCell>
                      <TableCell>
                        <span className="text-muted-foreground">
                          {itemCount} article{itemCount > 1 ? "s" : ""}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={priority.color}>
                          {priority.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={`${status.color} flex items-center gap-1 w-fit`}>
                          <StatusIcon className="w-3 h-3" />
                          {status.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {new Date(request.created_at).toLocaleDateString("fr-FR", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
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
                              <Link href={`/requests/${request.id}`} className="flex items-center gap-2">
                                <Eye className="w-4 h-4" />
                                Voir détails
                              </Link>
                            </DropdownMenuItem>

                            {/* Admin can approve/reject pending requests */}
                            {permissions.canApproveRequest(userRole) && request.status === "pending" && (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem asChild>
                                  <Link
                                    href={`/requests/${request.id}/validate`}
                                    className="flex items-center gap-2 text-success"
                                  >
                                    <CheckCircle className="w-4 h-4" />
                                    Valider
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                  <Link
                                    href={`/requests/${request.id}/reject`}
                                    className="flex items-center gap-2 text-destructive"
                                  >
                                    <XCircle className="w-4 h-4" />
                                    Rejeter
                                  </Link>
                                </DropdownMenuItem>
                              </>
                            )}

                            {/* Gestionnaire can process approved requests */}
                            {permissions.canProcessRequest(userRole) && request.status === "approved" && (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem asChild>
                                  <Link href={`/requests/${request.id}/process`} className="flex items-center gap-2">
                                    <Package className="w-4 h-4" />
                                    Préparer
                                  </Link>
                                </DropdownMenuItem>
                              </>
                            )}

                            {/* Owner can cancel pending requests */}
                            {request.requested_by === userId && request.status === "pending" && (
                              <>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem className="text-destructive focus:text-destructive">
                                  <XCircle className="w-4 h-4 mr-2" />
                                  Annuler
                                </DropdownMenuItem>
                              </>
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

        <div className="mt-4 text-sm text-muted-foreground">{filteredRequests.length} demande(s) affichée(s)</div>
      </CardContent>
    </Card>
  )
}
