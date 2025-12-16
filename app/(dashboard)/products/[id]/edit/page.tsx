import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/actions/auth"
import { redirect, notFound } from "next/navigation"
import { ProductForm } from "@/components/products/product-form"
import { permissions } from "@/lib/utils/permissions"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

// Validate UUID
function isValidUUID(id: string) {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    return uuidRegex.test(id)
}

export default async function EditProductPage({ params }: { params: { id: string } }) {
    const { id } = await params

    // Validate UUID
    if (!isValidUUID(id)) {
        redirect("/products")
    }

    const user = await getCurrentUser()
    if (!user) redirect("/auth/login")

    if (!permissions.canUpdateProduct(user.role)) {
        redirect("/products")
    }

    const supabase = await createClient()

    // Fetch product
    const { data: product, error } = await supabase.from("products").select("*").eq("id", id).single()

    if (error || !product) {
        notFound()
    }

    // Fetch categories
    const { data: categories } = await supabase.from("categories").select("*").order("name")

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                <Link href={`/products/${id}`}>
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="w-4 h-4" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Modifier le produit</h1>
                    <p className="text-muted-foreground">{product.name}</p>
                </div>
            </div>

            <ProductForm categories={categories || []} product={product} />
        </div>
    )
}
