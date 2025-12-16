import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ArrowDownToLine, ArrowUpFromLine } from "lucide-react"
import type { StockEntry, StockExit } from "@/types/database"

interface RecentActivityProps {
  entries: StockEntry[]
  exits: StockExit[]
}

export function RecentActivity({ entries, exits }: RecentActivityProps) {
  // Combine and sort by date
  const activities = [
    ...entries.map((e) => ({
      type: "entry" as const,
      id: e.id,
      productName: (e.product as { name: string })?.name || "Produit",
      quantity: e.quantity,
      date: new Date(e.created_at),
    })),
    ...exits.map((e) => ({
      type: "exit" as const,
      id: e.id,
      productName: (e.product as { name: string })?.name || "Produit",
      quantity: e.quantity,
      date: new Date(e.created_at),
    })),
  ]
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 8)

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Activité Récente</CardTitle>
        <CardDescription>Derniers mouvements de stock</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[320px] pr-4">
          <div className="space-y-4">
            {activities.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">Aucune activité récente</p>
            ) : (
              activities.map((activity) => (
                <div key={activity.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                  <div
                    className={`p-2 rounded-full ${
                      activity.type === "entry" ? "bg-success/10 text-success" : "bg-warning/10 text-warning"
                    }`}
                  >
                    {activity.type === "entry" ? (
                      <ArrowDownToLine className="w-4 h-4" />
                    ) : (
                      <ArrowUpFromLine className="w-4 h-4" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{activity.productName}</p>
                    <p className="text-xs text-muted-foreground">
                      {activity.type === "entry" ? "Entrée" : "Sortie"} de {activity.quantity} unités
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {activity.date.toLocaleDateString("fr-FR", {
                      day: "2-digit",
                      month: "short",
                    })}
                  </span>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
