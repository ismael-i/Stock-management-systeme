import type React from "react"
import { Sidebar } from "./sidebar"
import { Header } from "./header"
import type { Profile } from "@/types/database"

interface AppShellProps {
  children: React.ReactNode
  user: Profile
}

export function AppShell({ children, user }: AppShellProps) {
  return (
    <div className="flex h-screen overflow-hidden bg-muted/30">
      <Sidebar userRole={user.role} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header user={user} />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  )
}
