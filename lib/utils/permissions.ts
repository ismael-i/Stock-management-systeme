import type { UserRole } from "@/types/database"

export const permissions = {
  // Products
  canViewProducts: (role: UserRole) => true,
  canCreateProduct: (role: UserRole) => role === "admin",
  canUpdateProduct: (role: UserRole) => role === "admin",
  canDeleteProduct: (role: UserRole) => role === "admin",

  // Stock Entries
  canViewStockEntries: (role: UserRole) => true,
  canCreateStockEntry: (role: UserRole) => ["admin", "gestionnaire"].includes(role),
  canUpdateStockEntry: (role: UserRole) => ["admin", "gestionnaire"].includes(role),
  canDeleteStockEntry: (role: UserRole) => role === "admin",

  // Stock Requests
  canViewAllRequests: (role: UserRole) => ["admin", "gestionnaire"].includes(role),
  canViewOwnRequests: (role: UserRole) => true,
  canCreateRequest: (role: UserRole) => true,
  canApproveRequest: (role: UserRole) => role === "admin",
  canProcessRequest: (role: UserRole) => ["admin", "gestionnaire"].includes(role),
  canCancelRequest: (role: UserRole) => true, // Own pending only

  // Stock Exits
  canViewStockExits: (role: UserRole) => true,
  canConfirmExit: (role: UserRole) => ["admin", "gestionnaire"].includes(role),

  // Users
  canViewUsers: (role: UserRole) => role === "admin",
  canManageUsers: (role: UserRole) => role === "admin",

  // Reports & Audit
  canViewReports: (role: UserRole) => ["admin", "gestionnaire"].includes(role),
  canViewAuditLogs: (role: UserRole) => role === "admin",

  // Alerts
  canViewAlerts: (role: UserRole) => ["admin", "gestionnaire"].includes(role),
  canManageAlerts: (role: UserRole) => ["admin", "gestionnaire"].includes(role),

  // Suppliers & Categories
  canManageSuppliers: (role: UserRole) => role === "admin",
  canManageCategories: (role: UserRole) => role === "admin",
}

export function getRoleLabel(role: UserRole): string {
  const labels: Record<UserRole, string> = {
    admin: "Administrateur",
    commercial: "Commercial",
    gestionnaire: "Gestionnaire de Stock",
  }
  return labels[role]
}

export function getRoleBadgeColor(role: UserRole): string {
  const colors: Record<UserRole, string> = {
    admin: "bg-red-100 text-red-800",
    commercial: "bg-blue-100 text-blue-800",
    gestionnaire: "bg-green-100 text-green-800",
  }
  return colors[role]
}
