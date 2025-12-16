import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/actions/auth"
import { redirect } from "next/navigation"
import { permissions } from "@/lib/utils/permissions"
import { AuditLogView } from "@/components/audit/audit-log-view"

export default async function AuditPage() {
  const user = await getCurrentUser()
  if (!user) redirect("/auth/login")

  if (!permissions.canViewAuditLogs(user.role)) {
    redirect("/dashboard")
  }

  const supabase = await createClient()

  const { data: logs } = await supabase
    .from("audit_logs")
    .select("*, user:profiles(id, full_name, email)")
    .order("created_at", { ascending: false })
    .limit(100)

  return <AuditLogView logs={logs || []} />
}
