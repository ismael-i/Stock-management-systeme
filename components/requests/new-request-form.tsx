"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Loader2, Save, ArrowLeft, Plus, Trash2, Package } from "lucide-react"
import Link from "next/link"
import type { RequestPriority } from "@/types/database"

interface Product {
  id: string
  name: string
  sku: string
  current_stock: number
  unit: string
}

interface RequestItem {
  product_id: string
  product: Product
  quantity: number
}

interface NewRequestFormProps {
  products: Product[]
  userId: string
}

function generateRequestNumber(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  const time = String(now.getTime()).slice(-6)
  const random = Math.random().toString(36).substring(2, 6).toUpperCase()
  return `DEM-${year}${month}${day}-${time}-${random}`
}

export function NewRequestForm({ products, userId }: NewRequestFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [priority, setPriority] = useState<RequestPriority>("normal")
  const [reason, setReason] = useState("")
  const [notes, setNotes] = useState("")
  const [items, setItems] = useState<RequestItem[]>([])

  const [selectedProduct, setSelectedProduct] = useState("")
  const [selectedQuantity, setSelectedQuantity] = useState(1)

  const availableProducts = products.filter((p) => !items.some((item) => item.product_id === p.id))

  const addItem = () => {
    const product = products.find((p) => p.id === selectedProduct)
    if (!product) return

    if (selectedQuantity > product.current_stock) {
      setError(`Stock insuffisant. Maximum disponible: ${product.current_stock}`)
      return
    }

    setItems([
      ...items,
      {
        product_id: product.id,
        product,
        quantity: selectedQuantity,
      },
    ])
    setSelectedProduct("")
    setSelectedQuantity(1)
    setError(null)
  }

  const removeItem = (productId: string) => {
    setItems(items.filter((item) => item.product_id !== productId))
  }

  const updateQuantity = (productId: string, quantity: number) => {
    setItems(
      items.map((item) => {
        if (item.product_id === productId) {
          const maxStock = item.product.current_stock
          return { ...item, quantity: Math.min(Math.max(1, quantity), maxStock) }
        }
        return item
      }),
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (items.length === 0) {
      setError("Veuillez ajouter au moins un article à la demande")
      return
    }

    setIsLoading(true)
    setError(null)

    const supabase = createClient()

    try {
      const requestNumber = generateRequestNumber()

      // Create the request
      const { data: request, error: requestError } = await supabase
        .from("stock_requests")
        .insert({
          request_number: requestNumber,
          requested_by: userId,
          priority,
          reason: reason || null,
          notes: notes || null,
        })
        .select()
        .single()

      if (requestError) throw requestError

      // Create request items
      const { error: itemsError } = await supabase.from("stock_request_items").insert(
        items.map((item) => ({
          request_id: request.id,
          product_id: item.product_id,
          requested_quantity: item.quantity,
        })),
      )

      if (itemsError) throw itemsError

      router.push("/requests")
      router.refresh()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Request Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Informations de la demande</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="priority">Priorité</Label>
              <Select value={priority} onValueChange={(v) => setPriority(v as RequestPriority)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Basse</SelectItem>
                  <SelectItem value="normal">Normale</SelectItem>
                  <SelectItem value="high">Haute</SelectItem>
                  <SelectItem value="urgent">Urgente</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reason">Motif</Label>
              <Input
                id="reason"
                placeholder="Ex: Commande client, réapprovisionnement..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">Notes complémentaires</Label>
            <Textarea
              id="notes"
              placeholder="Informations supplémentaires..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
            />
          </div>
        </CardContent>
      </Card>

      {/* Add Items */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Articles demandés</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Add Item Form */}
          <div className="flex flex-col md:flex-row gap-4 p-4 bg-muted/50 rounded-lg">
            <div className="flex-1">
              <Label htmlFor="product" className="sr-only">
                Produit
              </Label>
              <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un produit" />
                </SelectTrigger>
                <SelectContent>
                  {availableProducts.map((product) => (
                    <SelectItem key={product.id} value={product.id}>
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-muted-foreground" />
                        <span>{product.name}</span>
                        <span className="text-muted-foreground">({product.current_stock} dispo.)</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-full md:w-32">
              <Label htmlFor="quantity" className="sr-only">
                Quantité
              </Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                max={products.find((p) => p.id === selectedProduct)?.current_stock || 999}
                value={selectedQuantity}
                onChange={(e) => setSelectedQuantity(Number.parseInt(e.target.value) || 1)}
                placeholder="Qté"
              />
            </div>
            <Button type="button" onClick={addItem} disabled={!selectedProduct} className="w-full md:w-auto">
              <Plus className="w-4 h-4 mr-2" />
              Ajouter
            </Button>
          </div>

          {/* Items Table */}
          {items.length > 0 ? (
            <div className="rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>Produit</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead className="text-right">Stock dispo.</TableHead>
                    <TableHead className="text-right">Quantité</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item) => (
                    <TableRow key={item.product_id}>
                      <TableCell className="font-medium">{item.product.name}</TableCell>
                      <TableCell className="font-mono text-sm text-muted-foreground">{item.product.sku}</TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {item.product.current_stock} {item.product.unit}
                      </TableCell>
                      <TableCell className="text-right">
                        <Input
                          type="number"
                          min="1"
                          max={item.product.current_stock}
                          value={item.quantity}
                          onChange={(e) => updateQuantity(item.product_id, Number.parseInt(e.target.value) || 1)}
                          className="w-20 ml-auto"
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeItem(item.product_id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground border border-dashed border-border rounded-lg">
              Aucun article ajouté. Sélectionnez des produits ci-dessus.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Error */}
      {error && <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">{error}</p>}

      {/* Actions */}
      <div className="flex items-center gap-4">
        <Link href="/requests">
          <Button type="button" variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Annuler
          </Button>
        </Link>
        <Button type="submit" disabled={isLoading || items.length === 0}>
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Envoi en cours...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              Soumettre la demande
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
