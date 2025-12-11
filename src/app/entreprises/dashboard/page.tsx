'use client'

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  Building2, 
  Plus, 
  Users, 
  Loader2, 
  MapPin, 
  LogOut,
  Briefcase,
  TrendingUp,
  LayoutDashboard,
  ArrowRight // <--- C'était l'oubli !
} from "lucide-react"
import { supabase } from "@/lib/supabase"
import Link from "next/link"
import { useRouter } from 'next/navigation'

interface Internship {
  id: string
  title: string
  sector: string
  location: string
  created_at: string
  candidatures_count?: number
}

export default function CompanyDashboard() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [offers, setOffers] = useState<Internship[]>([])
  const [userEmail, setUserEmail] = useState<string>('')
  
  // Stats
  const [stats, setStats] = useState({
    totalOffers: 0,
    totalCandidates: 0,
    newCandidates: 0
  })

  useEffect(() => {
    const loadDashboard = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/entreprises/login')
        return
      }
      setUserEmail(user.email || '')

      const { data: offersData } = await supabase
        .from('internships')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      let totalCandidatures = 0

      if (offersData) {
        const offersWithCount = await Promise.all(offersData.map(async (offer) => {
          const { count } = await supabase
            .from('candidatures')
            .select('*', { count: 'exact', head: true })
            .eq('internship_id', offer.id)
          
          totalCandidatures += count || 0
          return { ...offer, candidatures_count: count || 0 }
        }))
        setOffers(offersWithCount)
        setStats({
            totalOffers: offersData.length,
            totalCandidates: totalCandidatures,
            newCandidates: totalCandidatures 
        })
      }
      setLoading(false)
    }

    loadDashboard()
  }, [router])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  if (loading) return <div className="h-screen flex items-center justify-center bg-slate-50"><Loader2 className="animate-spin h-8 w-8 text-blue-700" /></div>

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      
      {/* NAVBAR */}
      <nav className="bg-white border-b border-slate-200 h-16 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 h-full flex justify-between items-center">
          <div className="flex items-center gap-3">
            {/* Logo de la marque (Bleu) */}
            <div className="flex items-center gap-2 cursor-pointer">
                <Building2 className="text-blue-700 h-6 w-6" />
                <span className="text-lg font-bold tracking-tight text-blue-900">
                  CitéTalents
                </span>
            </div>
            <div className="h-6 w-px bg-slate-200 mx-2 hidden sm:block"></div>
            <span className="text-sm font-medium text-slate-500 hidden sm:block">Espace Recruteur</span>
          </div>

          <div className="flex items-center gap-4">
             <span className="text-xs text-slate-400 hidden sm:block">{userEmail}</span>
             <Button variant="ghost" onClick={handleLogout} className="text-slate-500 hover:text-red-600 hover:bg-red-50 text-xs h-9">
                <LogOut className="h-4 w-4 mr-2" /> Déconnexion
             </Button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-10 space-y-8">
        
        {/* EN-TÊTE + ACTION PRINCIPALE */}
        <div className="flex flex-col md:flex-row justify-between items-end gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
                <LayoutDashboard className="h-8 w-8 text-blue-700" /> 
                Tableau de bord
            </h1>
            <p className="text-slate-500 mt-2">Bienvenue. Voici l'activité récente de vos offres.</p>
          </div>
          <Link href="/entreprises/poster">
            {/* Bouton principal en BLEU 700 */}
            <Button className="bg-blue-700 hover:bg-blue-800 text-white shadow-lg shadow-blue-900/10 transition-all h-11 px-6 text-base">
              <Plus className="h-5 w-5 mr-2" /> Publier une offre
            </Button>
          </Link>
        </div>

        {/* KPIs (STATISTIQUES) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow group">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-bold text-slate-500 uppercase tracking-wider">Offres Actives</CardTitle>
              <Briefcase className="h-5 w-5 text-blue-200 group-hover:text-blue-600 transition-colors" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">{stats.totalOffers}</div>
              <p className="text-xs text-slate-400 mt-1">Visibles actuellement</p>
            </CardContent>
          </Card>

          <Link href="/entreprises/candidats">
            <Card className="border-slate-200 shadow-sm hover:shadow-md hover:border-blue-300 transition-all cursor-pointer group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-2 h-full bg-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" />
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-bold text-slate-500 uppercase tracking-wider group-hover:text-blue-700">Candidatures</CardTitle>
                <Users className="h-5 w-5 text-blue-200 group-hover:text-blue-600 transition-colors" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900 group-hover:text-blue-700 transition-colors">{stats.totalCandidates}</div>
                <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                  <span className="text-green-600 font-medium flex items-center bg-green-50 px-1.5 rounded">
                    <TrendingUp className="h-3 w-3 mr-1" /> +{stats.newCandidates}
                  </span> 
                  cette semaine
                </p>
              </CardContent>
            </Card>
          </Link>

          <Card className="border-slate-200 shadow-sm bg-slate-50/50 border-dashed">
             <CardContent className="flex flex-col justify-center h-full py-6">
                 <h3 className="text-sm font-semibold text-slate-900 mb-1">Un problème ?</h3>
                 <p className="text-xs text-slate-500 mb-3">Notre équipe support est là pour vous aider à recruter.</p>
                 <Button variant="outline" size="sm" className="bg-white border-slate-200 hover:bg-slate-50 text-slate-600 w-fit">
                    Contacter le support
                 </Button>
             </CardContent>
          </Card>
        </div>

        {/* LISTE DES OFFRES */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Vos dernières annonces</h2>
            {offers.length > 0 && (
                <Link href="/entreprises/offres" className="text-sm text-blue-700 hover:text-blue-800 hover:underline font-medium">
                    Voir tout l'historique
                </Link>
            )}
          </div>

          {offers.length === 0 ? (
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-12 text-center bg-white">
              <div className="bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Briefcase className="h-8 w-8 text-blue-300" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Aucune offre publiée</h3>
              <p className="text-slate-500 mb-6 max-w-sm mx-auto mt-2">
                  Votre tableau de bord est vide. Créez votre première annonce pour commencer à recevoir des CVs.
              </p>
              <Link href="/entreprises/poster">
                <Button variant="outline" className="border-blue-200 text-blue-700 hover:bg-blue-50">
                    Créer une offre maintenant
                </Button>
              </Link>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <div className="grid grid-cols-1 divide-y divide-slate-100">
                {offers.map((offer) => (
                  <div key={offer.id} className="p-5 hover:bg-slate-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    
                    {/* Info Offre */}
                    <div className="flex items-start gap-4">
                      {/* Icône sur fond BLEU CLAIR */}
                      <div className="bg-blue-50 text-blue-700 p-3 rounded-lg shrink-0">
                        <Briefcase className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-base">{offer.title}</h3>
                        <div className="flex items-center gap-3 mt-1.5 text-sm text-slate-500">
                            <Badge variant="secondary" className="bg-slate-100 text-slate-600 font-normal hover:bg-slate-200">
                                {offer.sector}
                            </Badge>
                            <span className="flex items-center gap-1 text-xs"><MapPin className="h-3 w-3" /> {offer.location}</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions & Stats */}
                    <div className="flex items-center gap-6 pl-16 sm:pl-0">
                        <div className="text-right mr-2 hidden sm:block">
                            <div className="text-lg font-bold text-slate-900">{offer.candidatures_count}</div>
                            <div className="text-[10px] text-slate-400 uppercase tracking-wide font-semibold">Candidats</div>
                        </div>
                        <Link href="/entreprises/candidats">
                            <Button size="sm" className="bg-white hover:bg-blue-50 text-slate-700 border border-slate-200 hover:border-blue-200 shadow-sm transition-all">
                                Gérer <ArrowRight className="h-3 w-3 ml-2" />
                            </Button>
                        </Link>
                    </div>

                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </main>
    </div>
  )
}