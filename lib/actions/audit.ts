"use server"

import { createClient } from "@/lib/supabase/server"

interface AuditLogEntry {
  user_id: string
  action: string
  entity_type: string
  entity_id?: string
  old_values?: Record<string, unknown>
  new_values?: Record<string, unknown>
}

export async function createAuditLog(entry: AuditLogEntry) {
  const supabase = await createClient()

  const { error } = await supabase.from("audit_logs").insert({
    user_id: entry.user_id,
    action: entry.action,
    entity_type: entry.entity_type,
    entity_id: entry.entity_id,
    old_values: entry.old_values,
    new_values: entry.new_values,
  })

  if (error) {
    console.error("Error creating audit log:", error)
  }
}
