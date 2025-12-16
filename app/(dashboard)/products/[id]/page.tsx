import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/actions/auth"
import { redirect, notFound } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Edit, Package, TrendingUp, TrendingDown, AlertTriangle } from "lucide-react"
import Link from "next/link"
import { permissions } from "@/lib/utils/permissions"

// Validate UUID
function isValidUUID(id: string) {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    return uuidRegex.test(id)
}

export default async function ProductDetailPage({ params }: { params: { id: string } }) {
    const { id } = await params

    // Redirect reserved paths
    if (id === "new") {
        redirect("/products/new")
    }

    // Validate UUID
    if (!isValidUUID(id)) {
        redirect("/products")
    }

    const user = await getCurrentUser()
    if (!user) redirect("/auth/login")

    const supabase = await createClient()

    // Fetch product details
    const { data: product, error } = await supabase
        .from("products")
        .select("*, category:categories(id, name)")
        .eq("id", id)
        .single()

    if (error || !product) {
        notFound()
    }

    // Fetch recent stock movements
    const { data: stockIn } = await supabase
        .from("stock_entries")
        .select("*, creator:profiles!created_by(full_name), supplier:suppliers(name)")
        .eq("product_id", id)
        .order("entry_date", { ascending: false })
        .limit(5)

    const { data: stockOut } = await supabase
        .from("stock_exits")
        .select("*, request:stock_requests(request_number)")
        .eq("product_id", id)
        .order("exit_date", { ascending: false })
        .limit(5)

    const getStockStatus = () => {
        if (product.current_stock === 0) {
            return { label: "Rupture de stock", variant: "destructive" as const, icon: AlertTriangle }
        }
        if (product.current_stock <= product.min_stock_level) {
            return { label: "Stock faible", variant: "warning" as const, icon: AlertTriangle }
        }
        return { label: "Stock OK", variant: "success" as const, icon: Package }
    }

    const status = getStockStatus()
    const StatusIcon = status.icon

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/products">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="w-4 h-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">{product.name}</h1>
                        <p className="text-muted-foreground">SKU: {product.sku}</p>
                    </div>
                </div>
                {permissions.canUpdateProduct(user.role) && (
                    <Link href={`/products/${id}/edit`}>
                        <Button>
                            <Edit className="w-4 h-4 mr-2" />
                            Modifier
                        </Button>
                    </Link>
                )}
            </div>

            {/* Status & Stock Overview */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Stock actuel</p>
                                <p className="text-2xl font-bold text-foreground">
                                    {product.current_stock} {product.unit}
                                </p>
                            </div>
                            <Package className="w-8 h-8 text-primary" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Seuil d'alerte</p>
                                <p className="text-2xl font-bold text-foreground">
                                    {product.min_stock_level} {product.unit}
                                </p>
                            </div>
                            <AlertTriangle className="w-8 h-8 text-warning" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Prix unitaire</p>
                                <p className="text-2xl font-bold text-foreground">
                                    {new Intl.NumberFormat("fr-FR", {
                                        style: "currency",
                                        currency: "EUR",
                                    }).format(product.unit_price)}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground mb-2">État</p>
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
                                    <StatusIcon className="w-3 h-3 mr-1" />
                                    {status.label}
                                </Badge>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Product Details */}
            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Informations générales</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <p className="text-sm text-muted-foreground">Nom du produit</p>
                            <p className="font-medium">{product.name}</p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Description</p>
                            <p className="font-medium">{product.description || "Aucune description"}</p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Catégorie</p>
                            <p className="font-medium">{product.category?.name || "Non catégorisé"}</p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Unité de mesure</p>
                            <p className="font-medium">{product.unit}</p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Valeur du stock</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <p className="text-sm text-muted-foreground">Valeur totale</p>
                            <p className="text-2xl font-bold text-foreground">
                                {new Intl.NumberFormat("fr-FR", {
                                    style: "currency",
                                    currency: "EUR",
                                }).format(product.current_stock * product.unit_price)}
                            </p>
                        </div>
                        <div className="pt-4 border-t">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Stock actuel</span>
                                <span className="font-medium">
                                    {product.current_stock} {product.unit}
                                </span>
                            </div>
                            <div className="flex justify-between text-sm mt-2">
                                <span className="text-muted-foreground">Prix unitaire</span>
                                <span className="font-medium">
                                    {new Intl.NumberFormat("fr-FR", {
                                        style: "currency",
                                        currency: "EUR",
                                    }).format(product.unit_price)}
                                </span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Movements */}
            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-success" />
                            Entrées récentes
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {stockIn && stockIn.length > 0 ? (
                            <div className="space-y-3">
                                {stockIn.map((entry) => (
                                    <div key={entry.id} className="flex justify-between items-center pb-3 border-b last:border-0">
                                        <div>
                                            <p className="font-medium">
                                                +{entry.quantity} {product.unit}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {new Date(entry.entry_date).toLocaleDateString("fr-FR")}
                                            </p>
                                            <p className="text-xs text-muted-foreground">{entry.creator?.full_name}</p>
                                        </div>
                                        <p className="text-sm text-muted-foreground">{entry.supplier?.name || "-"}</p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground text-center py-4">Aucune entrée enregistrée</p>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <TrendingDown className="w-5 h-5 text-destructive" />
                            Sorties récentes
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {stockOut && stockOut.length > 0 ? (
                            <div className="space-y-3">
                                {stockOut.map((exit) => (
                                    <div key={exit.id} className="flex justify-between items-center pb-3 border-b last:border-0">
                                        <div>
                                            <p className="font-medium">
                                                -{exit.quantity} {product.unit}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {new Date(exit.exit_date).toLocaleDateString("fr-FR")}
                                            </p>
                                        </div>
                                        <p className="text-sm text-muted-foreground">{exit.request?.request_number || "-"}</p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground text-center py-4">Aucune sortie enregistrée</p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}