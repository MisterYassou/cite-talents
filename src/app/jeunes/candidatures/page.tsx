'use client'

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Building2, Calendar, ArrowLeft, Loader2, FileText } from "lucide-react"
import { supabase } from "@/lib/supabase"
import Link from "next/link"
import { useRouter } from "next/navigation"

// ✅ IMPORT DU GÉNÉRATEUR PDF
import DownloadConventionButton from "@/components/jeunes/DownloadConventionButton"

// On met à jour le type pour inclure 'sector' nécessaire au PDF
interface Application {
  id: string
  created_at: string
  message: string
  status: 'envoyee' | 'vue' | 'entretien' | 'acceptee' | 'refusee'
  internships: {
    id: string
    title: string
    company_name: string
    location: string
    sector: string // <--- Ajouté pour la convention
  }
}

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const fetchApplications = async () => {
      // 1. Vérification Auth
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        router.push('/login')
        return
      }

      // 2. Récupération des données
      const { data, error } = await supabase
        .from('candidatures')
        .select(`
          id,
          created_at,
          message,
          status,
          internships (
            id,
            title,
            company_name,
            location,
            sector
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) {
        console.error("Erreur:", error)
      } else {
        setApplications(data as any)
      }
      setLoading(false)
    }

    fetchApplications()
  }, [router])

  // Fonction d'affichage des badges
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'acceptee':
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-200 border-none px-3 py-1">✅ Acceptée</Badge>
      case 'refusee':
        return <Badge className="bg-red-100 text-red-700 hover:bg-red-200 border-none px-3 py-1">Refusée</Badge>
      case 'entretien':
        return <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-200 border-none px-3 py-1">🤝 Entretien !</Badge>
      case 'vue':
        return <Badge className="bg-blue-50 text-blue-700 hover:bg-blue-100 border-none px-3 py-1">👀 Vue</Badge>
      default:
        return <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-200 border-none px-3 py-1">📨 Envoyée</Badge>
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      
      {/* Header */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-4">
          <Link href="/jeunes/search">
            <Button variant="ghost" size="sm" className="gap-2 text-slate-600">
              <ArrowLeft className="h-4 w-4" /> Retour aux offres
            </Button>
          </Link>
          <span className="font-bold text-lg text-slate-900">Mes Candidatures</span>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-4 py-8">
        
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : applications.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
            <FileText className="h-12 w-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-700 mb-2">Aucune candidature</h3>
            <p className="text-slate-500 mb-6">Tu n'as pas encore postulé à un stage.</p>
            <Link href="/jeunes/search">
              <Button className="bg-blue-600 hover:bg-blue-700">Chercher un stage</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {applications.map((app) => (
              <Card key={app.id} className="overflow-hidden border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="bg-slate-50/50 px-6 py-3 border-b border-slate-100 flex justify-between items-center">
                  <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                    <Calendar className="h-3.5 w-3.5" />
                    Envoyée le {new Date(app.created_at).toLocaleDateString('fr-FR')}
                  </div>
                  {getStatusBadge(app.status)}
                </div>
                
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg text-slate-900">{app.internships.title}</CardTitle>
                  <CardDescription className="flex items-center gap-2 font-medium">
                    <Building2 className="h-4 w-4" /> {app.internships.company_name}
                    <span className="text-slate-300">•</span>
                    <span className="text-slate-500">{app.internships.location}</span>
                  </CardDescription>
                </CardHeader>
                
                {app.message && (
                  <CardContent>
                    <div className="bg-slate-50 p-4 rounded-lg text-sm text-slate-600 italic border border-slate-100">
                      "{app.message}"
                    </div>
                  </CardContent>
                )}

                {/* ✅ ZONE DE SUCCÈS : BOUTON PDF */}
                {app.status === 'acceptee' && (
                  <CardFooter className="bg-green-50 pt-4 pb-4 border-t border-green-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="text-sm text-green-800 font-medium">
                      🎉 Félicitations ! Stage validé.
                    </div>
                    
                    {/* Le Bouton Magique */}
                    <DownloadConventionButton 
                      studentName="Mon Nom (Stagiaire)"
                      companyName={app.internships.company_name}
                      companyAddress={app.internships.location || "Adresse non renseignée"}
                      sector={app.internships.sector || "Non spécifié"}
                      dates="Du Lundi au Vendredi"
                    />
                  </CardFooter>
                )}
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}