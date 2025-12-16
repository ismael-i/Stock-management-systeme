import { getCurrentUser } from "@/lib/actions/auth"
import { redirect } from "next/navigation"
import { SettingsView } from "@/components/settings/settings-view"

export default async function SettingsPage() {
  const user = await getCurrentUser()
  if (!user) redirect("/auth/login")

  return <SettingsView user={user} />
}
