"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import type { UserRole } from "@/types/database"
import { permissions } from "@/lib/utils/permissions"
import {
  Package,
  LayoutDashboard,
  BoxIcon,
  ArrowDownToLine,
  ArrowUpFromLine,
  FileText,
  Users,
  BarChart3,
  Settings,
  Bell,
  History,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"

interface SidebarProps {
  userRole: UserRole
}

export function Sidebar({ userRole }: SidebarProps) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)

  const navItems = [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
      show: true,
    },
    {
      label: "Produits",
      href: "/products",
      icon: BoxIcon,
      show: permissions.canViewProducts(userRole),
    },
    {
      label: "Entrées de Stock",
      href: "/stock/entries",
      icon: ArrowDownToLine,
      show: permissions.canViewStockEntries(userRole),
    },
    {
      label: "Sorties de Stock",
      href: "/stock/exits",
      icon: ArrowUpFromLine,
      show: permissions.canViewStockExits(userRole),
    },
    {
      label: "Demandes",
      href: "/requests",
      icon: FileText,
      show: true,
    },
    {
      label: "Utilisateurs",
      href: "/users",
      icon: Users,
      show: permissions.canViewUsers(userRole),
    },
    {
      label: "Rapports",
      href: "/reports",
      icon: BarChart3,
      show: permissions.canViewReports(userRole),
    },
    {
      label: "Alertes",
      href: "/alerts",
      icon: Bell,
      show: permissions.canViewAlerts(userRole),
    },
    {
      label: "Journal d'audit",
      href: "/audit",
      icon: History,
      show: permissions.canViewAuditLogs(userRole),
    },
    {
      label: "Paramètres",
      href: "/settings",
      icon: Settings,
      show: true,
    },
  ]

  return (
    <aside
      className={cn(
        "h-screen bg-card border-r border-border flex flex-col transition-all duration-300",
        collapsed ? "w-16" : "w-64",
      )}
    >
      {/* Logo */}
      <div className="h-16 border-b border-border flex items-center px-4 gap-2">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
          <Package className="w-5 h-5 text-primary-foreground" />
        </div>
        {!collapsed && <span className="font-bold text-foreground">StockPro</span>}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-1 px-2">
          {navItems
            .filter((item) => item.show)
            .map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                    title={collapsed ? item.label : undefined}
                  >
                    <item.icon className="w-5 h-5 flex-shrink-0" />
                    {!collapsed && <span>{item.label}</span>}
                  </Link>
                </li>
              )
            })}
        </ul>
      </nav>

      {/* Collapse Button */}
      <div className="p-2 border-t border-border">
        <Button variant="ghost" size="sm" className="w-full justify-center" onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4 mr-2" />
              <span>Réduire</span>
            </>
          )}
        </Button>
      </div>
    </aside>
  )
}
