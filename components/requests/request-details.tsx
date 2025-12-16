"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Package,
  Truck,
  Clock,
  User,
  Calendar,
  FileText,
  AlertCircle,
  Loader2,
} from "lucide-react"
import Link from "next/link"
import type { StockRequest, StockRequestItem, UserRole } from "@/types/database"
import { permissions } from "@/lib/utils/permissions"

interface RequestDetailsProps {
  request: StockRequest & { items: StockRequestItem[] }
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

export function RequestDetails({ request, userRole, userId }: RequestDetailsProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [showApproveDialog, setShowApproveDialog] = useState(false)
  const [showRejectDialog, setShowRejectDialog] = useState(false)
  const [showProcessDialog, setShowProcessDialog] = useState(false)
  const [rejectionReason, setRejectionReason] = useState("")
  const [approvedQuantities, setApprovedQuantities] = useState<Record<string, number>>(
    Object.fromEntries(request.items.map((item) => [item.id, item.requested_quantity])),
  )
  const [deliveredQuantities, setDeliveredQuantities] = useState<Record<string, number>>(
    Object.fromEntries(request.items.map((item) => [item.id, item.approved_quantity || item.requested_quantity])),
  )

  const status = statusConfig[request.status]
  const priority = priorityConfig[request.priority]
  const StatusIcon = status.icon
  const requester = request.requester as { full_name: string; email: string } | undefined
  const approver = request.approver as { full_name: string } | undefined

  const handleApprove = async () => {
    setIsLoading(true)
    const supabase = createClient()

    try {
      // Update request status
      const { error: requestError } = await supabase
        .from("stock_requests")
        .update({
          status: "approved",
          approved_by: userId,
          approved_at: new Date().toISOString(),
        })
        .eq("id", request.id)

      if (requestError) throw requestError

      // Update approved quantities for each item
      for (const item of request.items) {
        await supabase
          .from("stock_request_items")
          .update({ approved_quantity: approvedQuantities[item.id] })
          .eq("id", item.id)
      }

      router.refresh()
      setShowApproveDialog(false)
    } catch (error) {
      console.error("Error approving request:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleReject = async () => {
    if (!rejectionReason.trim()) return

    setIsLoading(true)
    const supabase = createClient()

    try {
      const { error } = await supabase
        .from("stock_requests")
        .update({
          status: "rejected",
          approved_by: userId,
          approved_at: new Date().toISOString(),
          rejection_reason: rejectionReason,
        })
        .eq("id", request.id)

      if (error) throw error

      router.refresh()
      setShowRejectDialog(false)
    } catch (error) {
      console.error("Error rejecting request:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleProcess = async () => {
    setIsLoading(true)
    const supabase = createClient()

    try {
      // Update request status to processing
      await supabase.from("stock_requests").update({ status: "processing" }).eq("id", request.id)

      // Create stock exits for each item
      for (const item of request.items) {
        const qty = deliveredQuantities[item.id]
        if (qty > 0) {
          await supabase.from("stock_exits").insert({
            request_id: request.id,
            request_item_id: item.id,
            product_id: item.product_id,
            quantity: qty,
            confirmed_by: userId,
          })
        }
      }

      router.refresh()
      setShowProcessDialog(false)
    } catch (error) {
      console.error("Error processing request:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/requests">
            <Button variant="outline" size="icon">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-foreground">{request.request_number}</h1>
              <Badge variant="secondary" className={`${status.color} flex items-center gap-1`}>
                <StatusIcon className="w-3 h-3" />
                {status.label}
              </Badge>
              <Badge variant="secondary" className={priority.color}>
                {priority.label}
              </Badge>
            </div>
            <p className="text-muted-foreground">Demande de sortie de stock</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          {permissions.canApproveRequest(userRole) && request.status === "pending" && (
            <>
              <Button variant="outline" onClick={() => setShowRejectDialog(true)}>
                <XCircle className="w-4 h-4 mr-2" />
                Rejeter
              </Button>
              <Button onClick={() => setShowApproveDialog(true)}>
                <CheckCircle className="w-4 h-4 mr-2" />
                Valider
              </Button>
            </>
          )}
          {permissions.canProcessRequest(userRole) && request.status === "approved" && (
            <Button onClick={() => setShowProcessDialog(true)}>
              <Package className="w-4 h-4 mr-2" />
              Préparer & Livrer
            </Button>
          )}
        </div>
      </div>

      {/* Info Cards */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Informations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Demandeur</p>
                <p className="font-medium">{requester?.full_name}</p>
                <p className="text-sm text-muted-foreground">{requester?.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Date de création</p>
                <p className="font-medium">
                  {new Date(request.created_at).toLocaleDateString("fr-FR", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
            </div>
            {request.reason && (
              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Motif</p>
                  <p className="font-medium">{request.reason}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Suivi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {approver && (
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">
                    {request.status === "rejected" ? "Rejeté par" : "Validé par"}
                  </p>
                  <p className="font-medium">{approver.full_name}</p>
                  {request.approved_at && (
                    <p className="text-sm text-muted-foreground">
                      {new Date(request.approved_at).toLocaleDateString("fr-FR")}
                    </p>
                  )}
                </div>
              </div>
            )}
            {request.rejection_reason && (
              <div className="p-3 bg-destructive/10 rounded-lg">
                <p className="text-sm font-medium text-destructive">Motif de rejet:</p>
                <p className="text-sm text-destructive">{request.rejection_reason}</p>
              </div>
            )}
            {request.notes && (
              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Notes</p>
                  <p className="text-sm">{request.notes}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Items */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Articles demandés</CardTitle>
          <CardDescription>Liste des produits inclus dans cette demande</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Produit</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead className="text-right">Qté Demandée</TableHead>
                  <TableHead className="text-right">Qté Approuvée</TableHead>
                  <TableHead className="text-right">Qté Livrée</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {request.items.map((item) => {
                  const product = item.product as { name: string; sku: string } | undefined
                  return (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{product?.name}</TableCell>
                      <TableCell className="font-mono text-sm text-muted-foreground">{product?.sku}</TableCell>
                      <TableCell className="text-right">{item.requested_quantity}</TableCell>
                      <TableCell className="text-right">{item.approved_quantity ?? "-"}</TableCell>
                      <TableCell className="text-right">
                        {item.delivered_quantity > 0 ? item.delivered_quantity : "-"}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Approve Dialog */}
      <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Valider la demande</DialogTitle>
            <DialogDescription>Vérifiez et ajustez les quantités approuvées si nécessaire</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produit</TableHead>
                  <TableHead className="text-right">Demandé</TableHead>
                  <TableHead className="text-right">Stock Dispo.</TableHead>
                  <TableHead className="text-right">Approuvé</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {request.items.map((item) => {
                  const product = item.product as { name: string; current_stock: number } | undefined
                  return (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{product?.name}</TableCell>
                      <TableCell className="text-right">{item.requested_quantity}</TableCell>
                      <TableCell className="text-right text-muted-foreground">{product?.current_stock}</TableCell>
                      <TableCell className="text-right">
                        <Input
                          type="number"
                          min="0"
                          max={Math.min(item.requested_quantity, product?.current_stock || 0)}
                          value={approvedQuantities[item.id]}
                          onChange={(e) =>
                            setApprovedQuantities({
                              ...approvedQuantities,
                              [item.id]: Number.parseInt(e.target.value) || 0,
                            })
                          }
                          className="w-20 ml-auto"
                        />
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowApproveDialog(false)}>
              Annuler
            </Button>
            <Button onClick={handleApprove} disabled={isLoading}>
              {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Confirmer la validation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rejeter la demande</DialogTitle>
            <DialogDescription>Indiquez le motif du rejet de cette demande</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="rejection">Motif du rejet *</Label>
              <Textarea
                id="rejection"
                placeholder="Expliquez pourquoi cette demande est rejetée..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)}>
              Annuler
            </Button>
            <Button variant="destructive" onClick={handleReject} disabled={isLoading || !rejectionReason.trim()}>
              {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Confirmer le rejet
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Process Dialog */}
      <Dialog open={showProcessDialog} onOpenChange={setShowProcessDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Préparer et livrer</DialogTitle>
            <DialogDescription>Confirmez les quantités réellement livrées</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produit</TableHead>
                  <TableHead className="text-right">Approuvé</TableHead>
                  <TableHead className="text-right">À livrer</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {request.items.map((item) => {
                  const product = item.product as { name: string } | undefined
                  const maxQty = item.approved_quantity || item.requested_quantity
                  return (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{product?.name}</TableCell>
                      <TableCell className="text-right">{maxQty}</TableCell>
                      <TableCell className="text-right">
                        <Input
                          type="number"
                          min="0"
                          max={maxQty}
                          value={deliveredQuantities[item.id]}
                          onChange={(e) =>
                            setDeliveredQuantities({
                              ...deliveredQuantities,
                              [item.id]: Number.parseInt(e.target.value) || 0,
                            })
                          }
                          className="w-20 ml-auto"
                        />
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowProcessDialog(false)}>
              Annuler
            </Button>
            <Button onClick={handleProcess} disabled={isLoading}>
              {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Confirmer la livraison
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
