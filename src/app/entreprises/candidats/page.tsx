'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2, CheckCircle, XCircle, MessageSquare, Briefcase, AlertTriangle } from "lucide-react"

export default function GestionCandidatsPage() {
  const [candidats, setCandidats] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState<string>('')

  // Charger les données
  const fetchCandidats = async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) return
    setUserId(user.id)

    // REQUÊTE : On cherche dans 'candidatures' (et non applications)
    const { data, error } = await supabase
      .from('candidatures')
      .select(`
        *,
        internships!inner (
          title,
          user_id
        )
      `)
      // FILTRE CRUCIAL : L'offre doit appartenir à l'entreprise connectée
      .eq('internships.user_id', user.id) 
      .order('created_at', { ascending: false })

    if (error) {
      console.error("Erreur chargement:", error)
    } else {
      setCandidats(data || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchCandidats()
  }, [])

  // Action : Accepter ou Refuser
  const updateStatus = async (id: string, newStatus: string) => {
    // Mise à jour visuelle immédiate
    setCandidats(prev => prev.map(c => c.id === id ? { ...c, status: newStatus } : c))

    await supabase
      .from('candidatures')
      .update({ status: newStatus })
      .eq('id', id)
  }

  if (loading) return <div className="p-10 flex justify-center"><Loader2 className="animate-spin" /></div>

  return (
    <div className="p-6 max-w-5xl mx-auto bg-slate-50 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Candidatures reçues</h1>
        <Button variant="outline" onClick={fetchCandidats}>Actualiser</Button>
      </div>

      {/* DEBUG ID : Pour vérifier qui est connecté */}
      <div className="text-xs text-slate-400 mb-4 font-mono">
        Connecté en tant que : {userId}
      </div>

      {candidats.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-slate-200">
          <AlertTriangle className="h-10 w-10 text-yellow-500 mx-auto mb-3" />
          <p className="text-slate-600 font-medium">Aucune candidature visible.</p>
          <p className="text-sm text-slate-400 mt-2 max-w-md mx-auto">
            Si tu es sûr qu'un élève a postulé, vérifie que c'est bien 
            <span className="font-bold text-slate-600"> CE compte entreprise </span> 
            qui a créé l'offre de stage.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {candidats.map((candidat) => (
            <Card key={candidat.id} className="p-5 flex flex-col md:flex-row gap-4 justify-between items-center">
              
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-slate-100 gap-1">
                    <Briefcase className="w-3 h-3" />
                    {candidat.internships?.title}
                  </Badge>
                  <span className="text-xs text-slate-400">
                    {new Date(candidat.created_at).toLocaleDateString()}
                  </span>
                </div>
                
                {candidat.message && (
                   <div className="bg-blue-50 p-3 rounded-lg text-sm text-slate-700 flex gap-2 border border-blue-100">
                       <MessageSquare className="w-4 h-4 mt-0.5 text-blue-400 shrink-0" />
                       "{candidat.message}"
                   </div>
                )}
              </div>

              <div className="flex items-center gap-3">
                {candidat.status === 'acceptee' ? (
                   <Badge className="bg-green-100 text-green-700 border-green-200 px-3 py-1">✅ Acceptée</Badge>
                ) : candidat.status === 'refusee' ? (
                   <Badge className="bg-red-100 text-red-700 border-red-200 px-3 py-1">Refusée</Badge>
                ) : (
                  <>
                    <Button 
                      variant="ghost" 
                      className="text-red-600 hover:bg-red-50"
                      onClick={() => updateStatus(candidat.id, 'refusee')}
                    >
                      Refuser
                    </Button>
                    <Button 
                      className="bg-green-600 hover:bg-green-700"
                      onClick={() => updateStatus(candidat.id, 'acceptee')}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Accepter
                    </Button>
                  </>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}