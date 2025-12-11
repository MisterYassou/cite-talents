'use client'

import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Landmark, Loader2, ArrowLeft } from "lucide-react"
import { supabase } from "@/lib/supabase"
import Link from "next/link"
import { useRouter } from 'next/navigation'

export default function MairieLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    // Connexion classique Supabase
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    setLoading(false)

    if (error) {
      alert("Erreur d'identification")
    } else {
      // 🚀 REDIRECTION VERS LE DASHBOARD MAIRIE
      router.push('/mairie/dashboard')
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 font-sans">
      
      {/* Retour discret */}
      <Link href="/" className="absolute top-8 left-8">
        <Button variant="ghost" className="gap-2 text-slate-500 hover:bg-white hover:text-slate-900">
           <ArrowLeft className="h-4 w-4" /> Retour site public
        </Button>
      </Link>

      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="bg-blue-900 text-white p-4 rounded-full w-fit mx-auto shadow-lg mb-4">
             <Landmark className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Administration</h1>
          <p className="text-sm text-slate-500">Accès réservé au Service Jeunesse</p>
        </div>

        <Card className="border-slate-200 shadow-xl bg-white">
          <CardContent className="pt-6">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-600 uppercase">Identifiant Agent</label>
                <Input 
                  type="email" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-slate-50 border-slate-200 focus-visible:ring-blue-900" 
                  placeholder="service.jeunesse@mairie.fr" 
                />
              </div>
              <div className="space-y-2">
                 <label className="text-xs font-bold text-slate-600 uppercase">Mot de passe</label>
                <Input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)} 
                  className="bg-slate-50 border-slate-200 focus-visible:ring-blue-900"
                />
              </div>
              <Button type="submit" className="w-full bg-blue-900 hover:bg-blue-800 text-white font-bold" disabled={loading}>
                {loading ? <Loader2 className="animate-spin" /> : "Connexion Sécurisée"}
              </Button>
            </form>
          </CardContent>
        </Card>
        
        <p className="text-center text-xs text-slate-400">
            Plateforme CitéTalents v1.0 • Accès restreint
        </p>
      </div>
    </div>
  )
}