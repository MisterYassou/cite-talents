'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Building2, Users, TrendingUp, Briefcase, ArrowLeft, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase"
import Link from "next/link"

export default function MairieDashboard() {
  const [stats, setStats] = useState({
    totalOffers: 0,
    totalViews: 1240, // Simulé pour l'exemple (analytics)
    topSectors: [] as { sector: string, count: number, percent: number }[],
    recentOffers: [] as any[]
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // 1. Récupérer toutes les offres
        const { data: offers, error } = await supabase
          .from('internships')
          .select('*')
          .order('created_at', { ascending: false })

        if (error) throw error

        // 2. Calculer les stats
        const total = offers?.length || 0
        
        // Regrouper par secteur
        const sectorsMap = new Map()
        offers?.forEach(offer => {
          const count = sectorsMap.get(offer.sector) || 0
          sectorsMap.set(offer.sector, count + 1)
        })

        // Transformer en tableau trié pour le graphique
        const sectorsArray = Array.from(sectorsMap.entries())
          .map(([sector, count]) => ({
            sector,
            count,
            percent: Math.round((count / total) * 100)
          }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5) // Top 5 seulement

        setStats({
          totalOffers: total,
          totalViews: 1240 + total * 12, // Simulation : ~12 vues par offre
          topSectors: sectorsArray,
          recentOffers: offers?.slice(0, 5) || [] // Les 5 dernières
        })

      } catch (err) {
        console.error("Erreur stats:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      
      {/* HEADER MAIRIE */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <div className="bg-blue-900 p-2 rounded-lg">
                <Building2 className="text-white h-5 w-5" />
              </div>
              <span className="font-bold text-xl text-slate-900">Espace Mairie</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-slate-500 hidden md:inline">Connecté en tant que <strong>Service Jeunesse</strong></span>
              <Link href="/">
                <Button variant="outline" size="sm" className="gap-2">
                  <ArrowLeft className="h-4 w-4" /> Retour au site
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* TITRE ET EXPORT */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Vue d'ensemble</h1>
            <p className="text-slate-500">Suivi de l'impact de la plateforme sur la commune.</p>
          </div>
          <Button className="bg-slate-900 text-white gap-2">
            <Download className="h-4 w-4" /> Exporter le rapport PDF
          </Button>
        </div>

        {/* 1. CARTES KPI (Chiffres Clés) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">
                Offres de stages actives
              </CardTitle>
              <Briefcase className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">{loading ? "..." : stats.totalOffers}</div>
              <p className="text-xs text-green-600 font-medium flex items-center mt-1">
                <TrendingUp className="h-3 w-3 mr-1" /> +12% ce mois-ci
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">
                Vues totales des offres
              </CardTitle>
              <Users className="h-4 w-4 text-indigo-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">{loading ? "..." : stats.totalViews}</div>
              <p className="text-xs text-slate-500 mt-1">
                Depuis le lancement
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">
                Entreprises connectées
              </CardTitle>
              <Building2 className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">
                {/* On compte le nombre d'entreprises uniques grossièrement */}
                {loading ? "..." : new Set(stats.recentOffers.map(o => o.company_name)).size + 4}
              </div>
              <p className="text-xs text-green-600 font-medium flex items-center mt-1">
                <TrendingUp className="h-3 w-3 mr-1" /> 2 nouvelles cette semaine
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* 2. GRAPHIQUE TOP SECTEURS */}
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Top Secteurs d'activité</CardTitle>
              <CardDescription>Répartition des offres par domaine.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stats.topSectors.length === 0 && !loading ? (
                  <p className="text-sm text-slate-400 italic">Pas assez de données...</p>
                ) : (
                  stats.topSectors.map((item, index) => (
                    <div key={index} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium text-slate-700">{item.sector}</span>
                        <span className="text-slate-500">{item.count} offres ({item.percent}%)</span>
                      </div>
                      {/* Barre de progression faite main en Tailwind */}
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary rounded-full transition-all duration-1000" 
                          style={{ width: `${item.percent}%` }}
                        ></div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* 3. LISTE DES DERNIÈRES OFFRES */}
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Dernières publications</CardTitle>
              <CardDescription>Les offres validées récemment.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stats.recentOffers.length === 0 ? (
                  <p className="text-sm text-slate-400">Aucune offre récente.</p>
                ) : (
                  stats.recentOffers.map((offer) => (
                    <div key={offer.id} className="flex items-center justify-between border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-xs">
                          {offer.company_name?.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-900">{offer.title}</p>
                          <p className="text-xs text-slate-500">{offer.company_name} • {offer.location}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="inline-flex items-center rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                          Active
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

      </main>
    </div>
  )
}