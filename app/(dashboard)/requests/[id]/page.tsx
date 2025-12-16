import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/actions/auth"
import { redirect, notFound } from "next/navigation"
import { RequestDetails } from "@/components/requests/request-details"

function isValidUUID(str: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  return uuidRegex.test(str)
}

export default async function RequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  if (id === "new") {
    redirect("/requests/new")
  }

  if (!isValidUUID(id)) {
    redirect("/requests")
  }

  const user = await getCurrentUser()
  if (!user) redirect("/auth/login")

  const supabase = await createClient()

  const { data: request } = await supabase
    .from("stock_requests")
    .select("*, requester:profiles!requested_by(*), approver:profiles!approved_by(*)")
    .eq("id", id)
    .single()

  if (!request) {
    notFound()
  }

  const { data: items } = await supabase
    .from("stock_request_items")
    .select("*, product:products(id, name, sku, current_stock, unit)")
    .eq("request_id", id)

  return <RequestDetails request={{ ...request, items: items || [] }} userRole={user.role} userId={user.id} />
}
