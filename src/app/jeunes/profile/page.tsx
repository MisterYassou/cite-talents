'use client'

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { UserCircle, Save, Loader2, ArrowLeft } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { useRouter } from 'next/navigation'
import Link from "next/link"

export default function StudentProfile() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [user, setUser] = useState<any>(null)

  // Les données du formulaire
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    school: '',
    grade: '',
    city: '',
    hobbies: '',
    dream_job: ''
  })

  // 1. Au chargement, on récupère l'utilisateur connecté
  useEffect(() => {
    const getProfile = async () => {
      try {
        setLoading(true)
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
          router.push('/login') // Si pas connecté, on renvoie au login
          return
        }

        setUser(user)

        // On récupère les infos déjà existantes s'il y en a
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()

        if (data) {
          setFormData({
            first_name: data.first_name || '',
            last_name: data.last_name || '',
            school: data.school || '',
            grade: data.grade || '',
            city: data.city || '',
            hobbies: data.hobbies || '',
            dream_job: data.dream_job || ''
          })
        }
      } catch (error) {
        console.error('Erreur chargement profil:', error)
      } finally {
        setLoading(false)
      }
    }

    getProfile()
  }, [router])

  // 2. Sauvegarde des données
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: user.id, // On utilise l'ID de l'utilisateur connecté
          ...formData,
          updated_at: new Date().toISOString(),
        })

      if (error) throw error
      
      // Une fois sauvé, on peut rediriger vers la recherche de stage
      router.push('/jeunes/search')

    } catch (error) {
      alert('Erreur lors de la sauvegarde !')
      console.error(error)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="flex justify-center items-center h-screen"><Loader2 className="animate-spin" /></div>
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        
        {/* Bouton retour */}
        <Link href="/">
           <Button variant="ghost" className="text-slate-500 gap-2 pl-0">
              <ArrowLeft className="h-4 w-4" /> Retour à l'accueil
           </Button>
        </Link>

        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mb-4">
              <UserCircle className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Ma Fiche d'Identité</CardTitle>
            <CardDescription>
              Dis-nous en plus sur toi pour trouver le stage parfait.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Prénom</Label>
                  <Input 
                    value={formData.first_name} 
                    onChange={e => setFormData({...formData, first_name: e.target.value})}
                    placeholder="Thomas" 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Nom</Label>
                  <Input 
                    value={formData.last_name} 
                    onChange={e => setFormData({...formData, last_name: e.target.value})}
                    placeholder="Dupont" 
                    required 
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Mon Collège / Lycée</Label>
                  <Input 
                    value={formData.school} 
                    onChange={e => setFormData({...formData, school: e.target.value})}
                    placeholder="Collège Jean Moulin" 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Ma Classe</Label>
                  <Input 
                    value={formData.grade} 
                    onChange={e => setFormData({...formData, grade: e.target.value})}
                    placeholder="3ème B" 
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Ma ville (Quartier)</Label>
                <Input 
                  value={formData.city} 
                  onChange={e => setFormData({...formData, city: e.target.value})}
                  placeholder="Centre-ville" 
                />
              </div>

              <div className="space-y-2">
                <Label>Mes centres d'intérêt (Hobbies)</Label>
                <Textarea 
                  value={formData.hobbies} 
                  onChange={e => setFormData({...formData, hobbies: e.target.value})}
                  placeholder="J'aime le football, les jeux vidéo et dessiner..." 
                />
              </div>

              <div className="space-y-2">
                <Label>Le métier de mes rêves (si je sais déjà)</Label>
                <Input 
                  value={formData.dream_job} 
                  onChange={e => setFormData({...formData, dream_job: e.target.value})}
                  placeholder="Architecte, Boulanger, Informaticien..." 
                />
              </div>

              <Button type="submit" className="w-full h-12 text-lg bg-primary hover:bg-primary-dark" disabled={saving}>
                {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                {saving ? 'Enregistrement...' : 'Enregistrer ma fiche'}
              </Button>

            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}