"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Search, Eye, History, User, FileText, Package, Users } from "lucide-react"
import type { AuditLog } from "@/types/database"

interface AuditLogViewProps {
  logs: AuditLog[]
}

const actionConfig: Record<string, { label: string; color: string }> = {
  create: { label: "Création", color: "bg-success/10 text-success" },
  update: { label: "Modification", color: "bg-info/10 text-info" },
  delete: { label: "Suppression", color: "bg-destructive/10 text-destructive" },
  approve: { label: "Validation", color: "bg-primary/10 text-primary" },
  reject: { label: "Rejet", color: "bg-warning/10 text-warning" },
  login: { label: "Connexion", color: "bg-muted text-muted-foreground" },
  logout: { label: "Déconnexion", color: "bg-muted text-muted-foreground" },
}

const entityConfig: Record<string, { label: string; icon: typeof Package }> = {
  product: { label: "Produit", icon: Package },
  stock_entry: { label: "Entrée de stock", icon: Package },
  stock_exit: { label: "Sortie de stock", icon: Package },
  stock_request: { label: "Demande", icon: FileText },
  user: { label: "Utilisateur", icon: Users },
  profile: { label: "Profil", icon: User },
}

export function AuditLogView({ logs }: AuditLogViewProps) {
  const [search, setSearch] = useState("")
  const [actionFilter, setActionFilter] = useState<string>("all")
  const [entityFilter, setEntityFilter] = useState<string>("all")

  const filteredLogs = logs.filter((log) => {
    const user = log.user as { full_name: string } | undefined
    const matchesSearch =
      user?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      log.action.toLowerCase().includes(search.toLowerCase()) ||
      log.entity_type.toLowerCase().includes(search.toLowerCase())

    const matchesAction = actionFilter === "all" || log.action === actionFilter
    const matchesEntity = entityFilter === "all" || log.entity_type === entityFilter

    return matchesSearch && matchesAction && matchesEntity
  })

  const uniqueActions = [...new Set(logs.map((l) => l.action))]
  const uniqueEntities = [...new Set(logs.map((l) => l.entity_type))]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Journal d&apos;Audit</h1>
          <p className="text-muted-foreground">Historique complet des actions sur la plateforme</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-primary/10">
              <History className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{logs.length}</p>
              <p className="text-sm text-muted-foreground">Total entrées</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-success/10">
              <FileText className="w-6 h-6 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold">{logs.filter((l) => l.action === "create").length}</p>
              <p className="text-sm text-muted-foreground">Créations</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-info/10">
              <Package className="w-6 h-6 text-info" />
            </div>
            <div>
              <p className="text-2xl font-bold">{logs.filter((l) => l.action === "update").length}</p>
              <p className="text-sm text-muted-foreground">Modifications</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-lg bg-destructive/10">
              <Users className="w-6 h-6 text-destructive" />
            </div>
            <div>
              <p className="text-2xl font-bold">{logs.filter((l) => l.action === "delete").length}</p>
              <p className="text-sm text-muted-foreground">Suppressions</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Table */}
      <Card>
        <CardHeader>
          <CardTitle>Entrées du Journal</CardTitle>
          <CardDescription>100 dernières actions enregistrées</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={actionFilter} onValueChange={setActionFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Action" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les actions</SelectItem>
                {uniqueActions.map((action) => (
                  <SelectItem key={action} value={action}>
                    {actionConfig[action]?.label || action}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={entityFilter} onValueChange={setEntityFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Entité" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les entités</SelectItem>
                {uniqueEntities.map((entity) => (
                  <SelectItem key={entity} value={entity}>
                    {entityConfig[entity]?.label || entity}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          <div className="rounded-lg border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Date/Heure</TableHead>
                  <TableHead>Utilisateur</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Entité</TableHead>
                  <TableHead className="w-[80px]">Détails</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      Aucune entrée trouvée
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredLogs.map((log) => {
                    const user = log.user as { full_name: string; email: string } | undefined
                    const action = actionConfig[log.action] || {
                      label: log.action,
                      color: "bg-muted text-muted-foreground",
                    }
                    const entity = entityConfig[log.entity_type] || { label: log.entity_type, icon: FileText }
                    const EntityIcon = entity.icon

                    return (
                      <TableRow key={log.id}>
                        <TableCell className="text-sm">
                          <div>{new Date(log.created_at).toLocaleDateString("fr-FR")}</div>
                          <div className="text-muted-foreground">
                            {new Date(log.created_at).toLocaleTimeString("fr-FR", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-muted-foreground" />
                            <span className="font-medium">{user?.full_name || "Système"}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={action.color}>
                            {action.label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <EntityIcon className="w-4 h-4 text-muted-foreground" />
                            <span>{entity.label}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <Eye className="w-4 h-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle>Détails de l&apos;action</DialogTitle>
                                <DialogDescription>
                                  {action.label} - {entity.label}
                                </DialogDescription>
                              </DialogHeader>
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground">Utilisateur</p>
                                    <p>{user?.full_name || "Système"}</p>
                                    {user?.email && <p className="text-sm text-muted-foreground">{user.email}</p>}
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground">Date</p>
                                    <p>
                                      {new Date(log.created_at).toLocaleDateString("fr-FR", {
                                        weekday: "long",
                                        year: "numeric",
                                        month: "long",
                                        day: "numeric",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      })}
                                    </p>
                                  </div>
                                </div>

                                {log.entity_id && (
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground">ID Entité</p>
                                    <p className="font-mono text-sm">{log.entity_id}</p>
                                  </div>
                                )}

                                {(log.old_values || log.new_values) && (
                                  <div className="grid grid-cols-2 gap-4">
                                    {log.old_values && (
                                      <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-2">
                                          Anciennes valeurs
                                        </p>
                                        <ScrollArea className="h-[200px] rounded-md border p-3">
                                          <pre className="text-xs">{JSON.stringify(log.old_values, null, 2)}</pre>
                                        </ScrollArea>
                                      </div>
                                    )}
                                    {log.new_values && (
                                      <div>
                                        <p className="text-sm font-medium text-muted-foreground mb-2">
                                          Nouvelles valeurs
                                        </p>
                                        <ScrollArea className="h-[200px] rounded-md border p-3">
                                          <pre className="text-xs">{JSON.stringify(log.new_values, null, 2)}</pre>
                                        </ScrollArea>
                                      </div>
                                    )}
                                  </div>
                                )}

                                {log.ip_address && (
                                  <div>
                                    <p className="text-sm font-medium text-muted-foreground">Adresse IP</p>
                                    <p className="font-mono text-sm">{log.ip_address}</p>
                                  </div>
                                )}
                              </div>
                            </DialogContent>
                          </Dialog>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>

          <div className="mt-4 text-sm text-muted-foreground">{filteredLogs.length} entrée(s) affichée(s)</div>
        </CardContent>
      </Card>
    </div>
  )
}
