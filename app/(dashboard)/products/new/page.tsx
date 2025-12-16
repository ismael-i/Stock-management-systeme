import { getCurrentUser } from "@/lib/actions/auth"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { ProductForm } from "@/components/products/product-form"
import { permissions } from "@/lib/utils/permissions"

export default async function NewProductPage() {
  const user = await getCurrentUser()
  if (!user) redirect("/auth/login")

  if (!permissions.canCreateProduct(user.role)) {
    redirect("/products")
  }

  const supabase = await createClient()

  const { data: categories } = await supabase.from("categories").select("*").order("name")

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Nouveau Produit</h1>
        <p className="text-muted-foreground">Ajoutez un nouveau produit au catalogue</p>
      </div>

      <ProductForm categories={categories || []} />
    </div>
  )
}
