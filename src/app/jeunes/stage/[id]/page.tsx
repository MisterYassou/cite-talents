'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Building2, MapPin, Calendar, ArrowLeft, Loader2, CheckCircle, Share2 } from "lucide-react"
import Link from 'next/link'
import Image from 'next/image'
import dynamic from 'next/dynamic'

// Carte dynamique (seulement si GPS dispo)
const MapWithNoSSR = dynamic(() => import('@/components/MapComponent'), { 
  ssr: false, 
  loading: () => <div className="bg-slate-100 h-48 w-full rounded-lg animate-pulse" /> 
})

export default function StageDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [offer, setOffer] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [hasApplied, setHasApplied] = useState(false)

  useEffect(() => {
    const fetchOffer = async () => {
      // 1. Récupérer l'offre
      const { data, error } = await supabase
        .from('internships')
        .select('*')
        .eq('id', params.id)
        .single()

      if (error) {
        console.error(error)
      } else {
        setOffer(data)
        
        // 2. Vérifier si déjà postulé
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
            const { count } = await supabase
                .from('candidatures')
                .select('*', { count: 'exact', head: true })
                .eq('internship_id', params.id as string)
                .eq('user_id', user.id)
            
            if (count && count > 0) setHasApplied(true)
        }
      }
      setLoading(false)
    }

    if (params.id) fetchOffer()
  }, [params.id])

  // Action : Postuler
  const handleApply = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        router.push('/login') // Redirige vers login si pas connecté
        return
    }

    const { error } = await supabase.from('candidatures').insert([{
        internship_id: offer.id,
        user_id: user.id,
        status: 'envoyee',
        message: "Bonjour, je suis très intéressé par votre offre de stage." // Message par défaut
    }])

    if (!error) {
        setHasApplied(true)
        alert("Candidature envoyée avec succès ! 🚀")
    }
  }

  if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-blue-600" /></div>
  if (!offer) return <div className="p-8 text-center">Offre introuvable.</div>

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20">
      
      {/* Navigation */}
      <div className="bg-white border-b border-slate-200 py-4 px-6 sticky top-0 z-20">
        <div className="max-w-4xl mx-auto">
            <Link href="/jeunes/search">
                <Button variant="ghost" size="sm" className="text-slate-600 hover:text-slate-900 pl-0 gap-2">
                    <ArrowLeft className="h-4 w-4" /> Retour aux offres
                </Button>
            </Link>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 mt-8">
        
        {/* EN-TÊTE OFFRE */}
        <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm mb-6 relative overflow-hidden">
            <div className="flex flex-col md:flex-row gap-6 items-start">
                
                {/* LOGO */}
                <div className="h-24 w-24 rounded-xl border border-slate-100 bg-white relative overflow-hidden shadow-sm flex items-center justify-center shrink-0">
                    {offer.logo_url ? (
                        <Image src={offer.logo_url} alt="Logo" fill className="object-cover" />
                    ) : (
                        <Building2 className="h-10 w-10 text-slate-300" />
                    )}
                </div>

                <div className="flex-1">
                    <div className="flex flex-wrap gap-2 mb-3">
                        <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200 border-none">{offer.sector}</Badge>
                        <Badge variant="outline">Stage de 3ème</Badge>
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">{offer.title}</h1>
                    <div className="flex items-center gap-2 text-slate-600 font-medium text-lg">
                        <Building2 className="h-5 w-5" /> {offer.company_name}
                    </div>
                    <div className="flex items-center gap-4 mt-4 text-slate-500 text-sm">
                        <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {offer.location}</span>
                        <span className="flex items-center gap-1"><Calendar className="h-4 w-4" /> 5 jours (Observation)</span>
                    </div>
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* COLONNE GAUCHE : DESCRIPTION */}
            <div className="md:col-span-2 space-y-6">
                <Card className="border-slate-200 shadow-sm">
                    <CardContent className="p-6">
                        <h2 className="text-xl font-bold text-slate-900 mb-4">À propos du stage</h2>
                        <div className="prose prose-slate text-slate-600 whitespace-pre-wrap leading-relaxed">
                            {offer.description}
                        </div>
                    </CardContent>
                </Card>

                {/* CARTE GPS (Si coordonnées dispo) */}
                {offer.lat && offer.lng && (
                    <Card className="border-slate-200 shadow-sm overflow-hidden">
                        <div className="h-64 w-full relative z-0">
                            {/* On passe l'offre dans un tableau pour réutiliser le composant Map */}
                            <MapWithNoSSR internships={[offer]} />
                        </div>
                        <div className="p-4 bg-slate-50 text-sm text-slate-500 border-t border-slate-200">
                            📍 {offer.location}
                        </div>
                    </Card>
                )}
            </div>

            {/* COLONNE DROITE : ACTION */}
            <div className="md:col-span-1">
                <Card className="border-slate-200 shadow-sm sticky top-24">
                    <CardContent className="p-6 space-y-4">
                        <div className="text-center pb-4 border-b border-slate-100">
                            <p className="text-sm text-slate-500 mb-1">Intéressé par ce stage ?</p>
                            <p className="font-bold text-slate-900">Postule en 1 clic</p>
                        </div>

                        {hasApplied ? (
                            <Button className="w-full bg-green-100 text-green-700 hover:bg-green-200 border border-green-200 h-12 text-lg font-bold" disabled>
                                <CheckCircle className="mr-2 h-5 w-5" /> Déjà postulé
                            </Button>
                        ) : (
                            <Button onClick={handleApply} className="w-full bg-blue-700 hover:bg-blue-800 h-12 text-lg font-bold shadow-lg shadow-blue-900/20">
                                Postuler maintenant
                            </Button>
                        )}

                        <Button variant="outline" className="w-full gap-2">
                            <Share2 className="h-4 w-4" /> Partager à un ami
                        </Button>
                    </CardContent>
                </Card>
            </div>

        </div>
      </main>
    </div>
  )
}