"use client"

import { useUser } from "./use-user"
import type { UserRole } from "@/types/database"

const permissions: Record<UserRole, string[]> = {
  admin: [
    "view_dashboard",
    "view_products",
    "create_product",
    "edit_product",
    "delete_product",
    "view_stock",
    "create_entry",
    "view_requests",
    "create_request",
    "approve_request",
    "reject_request",
    "prepare_request",
    "deliver_request",
    "view_users",
    "manage_users",
    "view_reports",
    "view_audit",
    "view_alerts",
    "manage_alerts",
    "view_settings",
    "manage_settings",
  ],
  gestionnaire: [
    "view_dashboard",
    "view_products",
    "view_stock",
    "create_entry",
    "view_requests",
    "prepare_request",
    "deliver_request",
    "view_alerts",
  ],
  commercial: ["view_dashboard", "view_products", "view_stock", "view_requests", "create_request", "view_own_requests"],
}

export function usePermissions() {
  const { user, role, loading } = useUser()

  const hasPermission = (permission: string): boolean => {
    if (!role) return false
    return permissions[role]?.includes(permission) ?? false
  }

  const hasAnyPermission = (perms: string[]): boolean => {
    return perms.some((p) => hasPermission(p))
  }

  const hasAllPermissions = (perms: string[]): boolean => {
    return perms.every((p) => hasPermission(p))
  }

  return {
    user,
    role,
    loading,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    isAdmin: role === "admin",
    isGestionnaire: role === "gestionnaire",
    isCommercial: role === "commercial",
  }
}
