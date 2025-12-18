import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Package, ArrowRight, BarChart3, Users, Shield, Zap } from "lucide-react"
import Orb from "@/components/bitsStyle/Orb"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#060B27]">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <Package className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-white">Optistock</span>
          </div>
          <Link href="/auth/login">
            <Button>Se connecter</Button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="container mx-auto px-4 py-20 text-center relative">
        <div style={{ width: '100%', height: '600px', position: 'relative' }}>
          <Orb
            hoverIntensity={0.5}
            rotateOnHover={true}
            hue={0}
            forceHoverState={false}
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <div className="inline-flex items-center gap-2 bg-black/50 text-white px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Zap className="w-4 h-4" />
              Gestion de stock nouvelle génération
            </div>
            <h1 className="text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-[#F6F6F7] to-[#7E808F] mb-6 text-balance max-w-4xl mx-auto leading-tight">
              Gérez votre stock avec précision et efficacité
            </h1>
            <p className="text-xl text-[#8F9BB7] mb-8 max-w-2xl mx-auto text-pretty">
              Une plateforme complète pour gérer vos entrées, sorties, et suivre votre inventaire en temps réel avec des
              statistiques détaillées.
            </p>
            <Link href="/auth/login">
              <Button size="lg" className="gap-2">
                Accéder à la plateforme
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 mx-auto gap-8 mb-12 max-w-4xl flex items-center justify-center text-center">
          <h2 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-[#F6F6F7] to-[#7E808F] mb-6 text-balance max-w-4xl mx-auto leading-tight">
            Des fonctionnalités performantes pour vous aider à gérer société
          </h2>

          <p className="text-md text-[#8F9BB7] max-w-2xl mx-auto text-pretty ">
            Optimisez chaque aspect de votre chaîne logistique avec des outils pensés pour la performance. De la traçabilité complète de vos articles à l'automatisation de vos flux, notre plateforme vous offre une visibilité totale sur vos ressources pour prendre des décisions éclairées et accélérer votre croissance.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="rounded-[23px] border-none bg-[#282D45] rounded-xl p-6">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
              <Package className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Gestion des Produits</h3>
            <p className="text-muted-foreground">
              Ajoutez, modifiez et suivez tous vos produits avec des informations détaillées sur les lots et
              fournisseurs.
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
              <BarChart3 className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-card-foreground mb-2">Statistiques en Temps Réel</h3>
            <p className="text-muted-foreground">
              Visualisez vos données avec des graphiques interactifs et des rapports personnalisables.
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl p-6">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
              <Users className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-card-foreground mb-2">Workflow de Validation</h3>
            <p className="text-muted-foreground">
              Gérez les demandes de sortie avec un système de validation multi-niveaux et traçabilité complète.
            </p>
          </div>
        </div>
      </section>

      {/* Roles Section */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-white text-center mb-12">Adapté à chaque rôle</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center">
                <Users className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-semibold text-blue-900 dark:text-blue-100">Commercial</h3>
            </div>
            <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
              <li>• Consulter le stock disponible</li>
              <li>• Créer des demandes de sortie</li>
              <li>• Suivre l&apos;état des demandes</li>
            </ul>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 rounded-xl p-6 border border-green-200 dark:border-green-800">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
                <Package className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-semibold text-green-900 dark:text-green-100">Gestionnaire</h3>
            </div>
            <ul className="space-y-2 text-sm text-green-800 dark:text-green-200">
              <li>• Préparer les marchandises</li>
              <li>• Confirmer les sorties</li>
              <li>• Gérer les entrées de stock</li>
            </ul>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 rounded-xl p-6 border border-purple-200 dark:border-purple-800">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <h3 className="font-semibold text-purple-900 dark:text-purple-100">Administrateur</h3>
            </div>
            <ul className="space-y-2 text-sm text-purple-800 dark:text-purple-200">
              <li>• Accès complet à la plateforme</li>
              <li>• Valider les demandes</li>
              <li>• Gérer les utilisateurs</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border mt-16">
        <div className="container mx-auto px-4 py-8 text-center text-muted-foreground">
          <p>&copy; 2025 StockPro. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  )
}
