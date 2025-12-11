'use client'

import { useEffect, useState } from "react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Archive, MapPin, Eye, ArrowLeft, Loader2, CheckCircle2, Link as LinkIcon, Edit } from "lucide-react"
import { supabase } from "@/lib/supabase"
import Link from "next/link"

export default function MyOffersPage() {
  const [offers, setOffers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Charger les offres de l'entreprise connectée
  const fetchOffers = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('internships')
        .select('*')
        .eq('user_id', user.id) // SEULEMENT mes offres
        .order('created_at', { ascending: false })

      if (data) setOffers(data)
    } catch (error) {
      console.error("Erreur:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchOffers() }, [])

  // Action Archiver / Republier
  const toggleArchive = async (id: string, currentStatus: boolean) => {
    const newStatus = !currentStatus // Inverse (True -> False)
    
    // Mise à jour de l'état "is_active" dans la base de données
    const { error } = await supabase
      .from('internships')
      .update({ is_active: newStatus })
      .eq('id', id)

    if (error) {
      alert("Erreur lors de la mise à jour du statut.")
    } else {
      // Mise à jour de la liste locale pour un affichage instantané
      setOffers(offers.map(o => o.id === id ? { ...o, is_active: newStatus } : o))
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Mes Offres</h1>
            <p className="text-slate-500">Gérez la visibilité de vos annonces de stage.</p>
          </div>
          <Link href="/entreprises/dashboard">
            <Button variant="outline" className="gap-2">
              <ArrowLeft className="h-4 w-4" /> Retour Dashboard
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : offers.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
            <p className="text-slate-500 mb-4">Vous n'avez aucune offre active.</p>
            <Link href="/entreprises/dashboard">
                <Button>Poster une offre</Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {offers.map((offer) => (
              <Card key={offer.id} className={`overflow-hidden flex flex-col md:flex-row md:items-center justify-between p-2 shadow-sm ${!offer.is_active ? 'bg-slate-100 opacity-80' : 'bg-white'}`}>
                <div className="p-4 flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {offer.is_active 
                      ? <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-none">En ligne</Badge> 
                      : <Badge variant="outline" className="text-slate-500 border-slate-300">Archivée</Badge>
                    }
                    <Badge variant="secondary">{offer.sector}</Badge>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{offer.title}</h3>
                  <div className="flex items-center gap-2 text-sm text-slate-500 mt-1"><MapPin className="h-4 w-4" /> {offer.location}</div>
                </div>

                <div className="p-4 flex items-center gap-2 border-t md:border-t-0 md:border-l border-slate-100">
                  <Link href={`/jeunes/stage/${offer.id}`} target="_blank">
                    <Button variant="ghost" size="sm" className="gap-2">
                        <Eye className="h-4 w-4" /> Voir l'offre
                    </Button>
                  </Link>
                  
                  {/* Bouton Archiver / Republier */}
                  <Button 
                    variant={offer.is_active ? "outline" : "default"} 
                    size="sm" 
                    onClick={() => toggleArchive(offer.id, offer.is_active)}
                    className="gap-2"
                  >
                    {offer.is_active ? <><Archive className="h-4 w-4" /> Archiver</> : <><CheckCircle2 className="h-4 w-4" /> Republier</>}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}