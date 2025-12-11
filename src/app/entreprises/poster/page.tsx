'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Building2, MapPin, Loader2, ArrowLeft, CheckCircle } from "lucide-react"
import Link from 'next/link'
// Import du composant qu'on vient de créer
import ImageUpload from "@/components/ImageUpload"

export default function PosterOffrePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  
  const [formData, setFormData] = useState({
    title: '',
    company_name: '',
    sector: '',
    location: '',
    description: '',
    logo_url: '' // Champ pour le logo
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    // 1. Vérification Auth
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      alert("Erreur : Vous devez être connecté.")
      router.push('/entreprises/login')
      return
    }

    // 2. Géocodage (Adresse -> GPS)
    let lat = null
    let lng = null
    try {
      const response = await fetch(`https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(formData.location)}&limit=1`)
      const data = await response.json()
      if (data.features && data.features.length > 0) {
        const coords = data.features[0].geometry.coordinates
        lng = coords[0]
        lat = coords[1]
      }
    } catch (err) { console.error("Erreur GPS:", err) }

    // 3. Insertion dans Supabase
    const { error } = await supabase.from('internships').insert([{
      user_id: user.id,
      title: formData.title,
      company_name: formData.company_name,
      sector: formData.sector,
      location: formData.location,
      description: formData.description,
      logo_url: formData.logo_url, // Sauvegarde de l'URL du logo
      lat, 
      lng,
      is_active: true
    }])

    setLoading(false)

    if (error) {
      alert("Erreur lors de la publication : " + error.message)
    } else {
      alert("🎉 Offre publiée avec succès !")
      router.push('/entreprises/dashboard')
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 font-sans">
      <div className="max-w-2xl mx-auto">
        
        {/* Bouton retour */}
        <Link href="/entreprises/dashboard">
          <Button variant="ghost" className="mb-6 pl-0 text-slate-500 hover:text-slate-900">
            <ArrowLeft className="h-4 w-4 mr-2" /> Retour au tableau de bord
          </Button>
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Publier une nouvelle offre</h1>
          <p className="text-slate-500 mt-2">Remplissez ce formulaire pour rendre votre stage visible aux élèves.</p>
        </div>

        <Card className="border border-slate-200 shadow-sm">
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Titre */}
              <div className="space-y-2">
                <Label htmlFor="title" className="font-bold">Titre du stage</Label>
                <Input 
                  id="title" 
                  name="title" 
                  placeholder="Ex: Découverte du métier de Boulanger" 
                  required 
                  value={formData.title}
                  onChange={handleChange}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Entreprise */}
                <div className="space-y-2">
                  <Label htmlFor="company_name" className="font-bold">Nom de l'entreprise</Label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input 
                      id="company_name" 
                      name="company_name" 
                      placeholder="Ma Boulangerie SAS" 
                      className="pl-9"
                      required 
                      value={formData.company_name}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                {/* Secteur */}
                <div className="space-y-2">
                  <Label htmlFor="sector" className="font-bold">Secteur d'activité</Label>
                  <select 
                    id="sector" 
                    name="sector" 
                    required
                    className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950"
                    value={formData.sector}
                    onChange={handleChange}
                  >
                    <option value="">Choisir un secteur...</option>
                    <option value="Boulangerie / Alimentation">Boulangerie / Alimentation</option>
                    <option value="Informatique / Numérique">Informatique / Numérique</option>
                    <option value="Santé / Social">Santé / Social</option>
                    <option value="Commerce / Vente">Commerce / Vente</option>
                    <option value="Bâtiment / Travaux">Bâtiment / Travaux</option>
                    <option value="Autre">Autre</option>
                  </select>
                </div>
              </div>

              {/* ZONE UPLOAD LOGO */}
              <div className="space-y-2">
                <Label className="font-bold">Logo de l'entreprise (Optionnel)</Label>
                <div className="bg-slate-50 p-4 rounded-lg border border-dashed border-slate-300">
                  <ImageUpload 
                    onUpload={(url) => setFormData({ ...formData, logo_url: url })} 
                    currentImage={formData.logo_url}
                  />
                </div>
              </div>

              {/* Adresse */}
              <div className="space-y-2">
                <Label htmlFor="location" className="font-bold">Adresse complète</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input 
                    id="location" 
                    name="location" 
                    placeholder="Ex: 10 Rue de la Paix, 75000 Paris" 
                    className="pl-9"
                    required 
                    value={formData.location}
                    onChange={handleChange}
                  />
                </div>
                <p className="text-xs text-slate-400">Nécessaire pour placer l'offre sur la carte.</p>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description" className="font-bold">Description de la mission</Label>
                <Textarea 
                  id="description" 
                  name="description" 
                  placeholder="Décrivez ce que l'élève va observer pendant sa semaine..." 
                  className="min-h-[150px]"
                  required 
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>

              {/* Submit */}
              <Button type="submit" className="w-full bg-blue-700 hover:bg-blue-800 text-white font-bold h-12 text-lg shadow-md transition-all" disabled={loading}>
                {loading ? (
                  <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Publication...</>
                ) : (
                  <><CheckCircle className="mr-2 h-5 w-5" /> Publier l'offre</>
                )}
              </Button>

            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}