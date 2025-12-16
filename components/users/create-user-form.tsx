"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, UserPlus, CheckCircle, Info } from "lucide-react"
import type { UserRole } from "@/types/database"

export function CreateUserForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [fullName, setFullName] = useState("")
  const [role, setRole] = useState<UserRole>("commercial")
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setSuccess(false)

    if (password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères")
      setIsLoading(false)
      return
    }

    try {
      // Appeler l'API pour créer l'utilisateur côté serveur
      const response = await fetch("/api/users/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, fullName, role }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Erreur lors de la création")
      }

      setSuccess(true)
      setEmail("")
      setPassword("")
      setFullName("")
      setRole("commercial")

      // Rafraîchir après 2 secondes
      setTimeout(() => {
        router.push("/users")
        router.refresh()
      }, 2000)
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "Une erreur est survenue")
    } finally {
      setIsLoading(false)
    }
  }

  const getRoleDescription = (role: UserRole) => {
    switch (role) {
      case "commercial":
        return "Peut voir les produits, créer des demandes de sortie et suivre leur statut."
      case "gestionnaire":
        return "Peut gérer le stock, préparer les commandes et confirmer les sorties."
      case "admin":
        return "Accès complet : gestion des utilisateurs, validation des demandes, configuration."
      default:
        return ""
    }
  }

  if (success) {
    return (
      <Card className="max-w-2xl">
        <CardContent className="p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-success" />
          </div>
          <h2 className="text-xl font-semibold mb-2">Utilisateur créé avec succès !</h2>
          <p className="text-muted-foreground mb-4">
            Un email de confirmation a été envoyé à {email}. L&apos;utilisateur devra confirmer son email avant de
            pouvoir se connecter.
          </p>
          <Button onClick={() => router.push("/users")}>Retour à la liste des utilisateurs</Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserPlus className="w-5 h-5" />
          Nouvel utilisateur
        </CardTitle>
        <CardDescription>
          Créez un compte pour un commercial ou un gestionnaire de stock. Ils recevront un email pour confirmer leur
          compte.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="fullName">Nom complet</Label>
            <Input
              id="fullName"
              type="text"
              placeholder="Jean Dupont"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Adresse email</Label>
            <Input
              id="email"
              type="email"
              placeholder="utilisateur@entreprise.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Mot de passe temporaire</Label>
            <Input
              id="password"
              type="password"
              placeholder="Minimum 6 caractères"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              L&apos;utilisateur pourra changer ce mot de passe après sa première connexion.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="role">Rôle</Label>
            <Select value={role} onValueChange={(value) => setRole(value as UserRole)}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionnez un rôle" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="commercial">Commercial</SelectItem>
                <SelectItem value="gestionnaire">Gestionnaire de Stock</SelectItem>
                <SelectItem value="admin">Administrateur</SelectItem>
              </SelectContent>
            </Select>
            <Alert className="mt-2">
              <Info className="h-4 w-4" />
              <AlertDescription>{getRoleDescription(role)}</AlertDescription>
            </Alert>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex gap-4">
            <Button type="button" variant="outline" onClick={() => router.push("/users")} disabled={isLoading}>
              Annuler
            </Button>
            <Button type="submit" disabled={isLoading} className="flex-1">
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Création en cours...
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4 mr-2" />
                  Créer l&apos;utilisateur
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
