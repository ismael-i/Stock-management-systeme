import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/actions/auth"
import { redirect } from "next/navigation"
import { RequestsTable } from "@/components/requests/requests-table"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"
import { permissions } from "@/lib/utils/permissions"

export default async function RequestsPage() {
  const user = await getCurrentUser()
  if (!user) redirect("/auth/login")

  const supabase = await createClient()

  // Fetch requests based on user role
  let query = supabase
    .from("stock_requests")
    .select("*, requester:profiles!requested_by(id, full_name, email), approver:profiles!approved_by(id, full_name)")
    .order("created_at", { ascending: false })

  // Commercial can only see their own requests
  if (!permissions.canViewAllRequests(user.role)) {
    query = query.eq("requested_by", user.id)
  }

  const { data: requests } = await query

  // Fetch request items for each request
  const requestsWithItems = await Promise.all(
    (requests || []).map(async (request) => {
      const { data: items } = await supabase
        .from("stock_request_items")
        .select("*, product:products(id, name, sku, current_stock)")
        .eq("request_id", request.id)
      return { ...request, items: items || [] }
    }),
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Demandes de Sortie</h1>
          <p className="text-muted-foreground">
            {permissions.canViewAllRequests(user.role)
              ? "Gérez toutes les demandes de sortie de stock"
              : "Suivez vos demandes de sortie de stock"}
          </p>
        </div>
        <Link href="/requests/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Nouvelle Demande
          </Button>
        </Link>
      </div>

      <RequestsTable requests={requestsWithItems} userRole={user.role} userId={user.id} />
    </div>
  )
}
