'use client'

import { useEffect, useState } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, MapPin, Building2, Loader2, ArrowRight, Filter } from "lucide-react"
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import Image from 'next/image'

interface Internship {
  id: string
  title: string
  company_name: string
  sector: string
  location: string
  description: string
  created_at: string
  logo_url: string | null
}

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [location, setLocation] = useState('')
  const [internships, setInternships] = useState<Internship[]>([])
  const [loading, setLoading] = useState(true)

  const fetchInternships = async () => {
    setLoading(true)
    let queryBuilder = supabase
      .from('internships')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false })

    if (query) queryBuilder = queryBuilder.ilike('title', `%${query}%`)
    if (location) queryBuilder = queryBuilder.ilike('location', `%${location}%`)

    const { data, error } = await queryBuilder
    if (!error) setInternships(data || [])
    setLoading(false)
  }

  useEffect(() => { fetchInternships() }, [])

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      
      {/* HEADER RECHERCHE (Logo remis !) */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3">
            <div className="flex flex-col md:flex-row gap-4 items-center">
                
                {/* ✅ LE LOGO EST DE RETOUR ICI */}
                <Link href="/" className="flex items-center gap-2 mr-6 shrink-0 group">
                    <Building2 className="text-blue-700 h-7 w-7 group-hover:scale-110 transition-transform" />
                    <span className="font-bold text-xl text-slate-900 tracking-tight">CitéTalents</span>
                </Link>
                
                <div className="flex-1 flex gap-2 w-full bg-slate-100 p-1 rounded-md border border-slate-200 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                        <Input 
                            placeholder="Métier (ex: Boulanger)" 
                            className="pl-9 bg-transparent border-none shadow-none focus-visible:ring-0 h-9"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                    </div>
                    <div className="w-px bg-slate-300 my-2 hidden md:block"></div>
                    <div className="relative flex-1 hidden md:block">
                        <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                        <Input 
                            placeholder="Ville" 
                            className="pl-9 bg-transparent border-none shadow-none focus-visible:ring-0 h-9"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                        />
                    </div>
                    <Button onClick={fetchInternships} className="bg-blue-700 hover:bg-blue-800 h-9 px-6 font-bold">
                        Trouver
                    </Button>
                </div>
            </div>
        </div>
      </div>

      {/* CONTENU PRINCIPAL */}
      <main className="max-w-4xl mx-auto p-4 py-8">
        
        <div className="flex items-center justify-between mb-6">
            <h1 className="text-xl font-bold text-slate-900">
                {loading ? "Chargement..." : `${internships.length} offres disponibles`}
            </h1>
            <Button variant="outline" size="sm" className="gap-2 text-slate-600 bg-white">
                <Filter className="h-4 w-4" /> Filtres
            </Button>
        </div>

        {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
                <p className="text-slate-500">Recherche des meilleurs stages...</p>
            </div>
        ) : (
            <div className="space-y-4">
                {internships.map((offer) => (
                    <Link href={`/jeunes/stage/${offer.id}`} key={offer.id} className="block group">
                        <Card className="p-6 hover:shadow-lg hover:border-blue-300 transition-all border-slate-200 flex flex-col sm:flex-row gap-6 items-start bg-white">
                            
                            {/* LOGO */}
                            <div className="h-20 w-20 shrink-0 rounded-lg border border-slate-100 bg-slate-50 relative overflow-hidden flex items-center justify-center shadow-sm">
                                {offer.logo_url ? (
                                    <Image src={offer.logo_url} alt="Logo" fill className="object-cover" />
                                ) : (
                                    <Building2 className="h-8 w-8 text-slate-300" />
                                )}
                            </div>

                            {/* CONTENU */}
                            <div className="flex-1 w-full">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="font-bold text-lg text-slate-900 group-hover:text-blue-700 transition-colors mb-1">
                                            {offer.title}
                                        </h3>
                                        <div className="text-slate-600 font-medium text-sm mb-2">
                                            {offer.company_name}
                                        </div>
                                    </div>
                                    <Badge variant="secondary" className="bg-blue-50 text-blue-700 hover:bg-blue-100 hidden sm:inline-flex">
                                        {offer.sector}
                                    </Badge>
                                </div>

                                <div className="flex items-center gap-4 text-sm text-slate-500 mb-4">
                                    <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {offer.location}</span>
                                    <span className="text-slate-300">|</span>
                                    <span>Stage de 3ème</span>
                                </div>

                                <p className="text-sm text-slate-500 line-clamp-2 mb-4">
                                    {offer.description}
                                </p>

                                <div className="flex items-center text-blue-600 text-sm font-bold group-hover:underline">
                                    Voir l'offre complète <ArrowRight className="h-4 w-4 ml-1" />
                                </div>
                            </div>
                        </Card>
                    </Link>
                ))}
            </div>
        )}
      </main>
    </div>
  )
}