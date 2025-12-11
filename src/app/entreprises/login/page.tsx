'use client'

import { useState, Suspense } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Building2, Loader2 } from "lucide-react"
import Link from 'next/link'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  // Si l'URL est /login?mode=signup, on affiche l'inscription par défaut
  const isSignupMode = searchParams.get('mode') === 'signup'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [isSignUp, setIsSignUp] = useState(isSignupMode)

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    if (isSignUp) {
      // INSCRIPTION
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        // On peut ajouter des métadonnées pour dire "c'est une entreprise"
        options: { data: { role: 'entreprise' } } 
      })
      if (error) alert(error.message)
      else alert("Inscription réussie ! Vérifie tes emails.")
    } else {
      // CONNEXION
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) {
        alert("Erreur: " + error.message)
      } else {
        // 🚀 REDIRECTION SPÉCIFIQUE ENTREPRISE
        router.push('/entreprises/dashboard')
      }
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
      <Link href="/entreprises" className="mb-8 flex items-center gap-2 text-2xl font-bold text-slate-900">
        <Building2 className="text-blue-700 h-8 w-8" />
        CitéTalents <span className="text-slate-500 font-normal">Recruteur</span>
      </Link>

      <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-center text-slate-900">
          {isSignUp ? "Créer un compte entreprise" : "Connexion Recruteur"}
        </h2>
        
        <form onSubmit={handleAuth} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email professionnel</label>
            <Input 
              type="email" 
              placeholder="rh@entreprise.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="bg-slate-50"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Mot de passe</label>
            <Input 
              type="password" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="bg-slate-50"
            />
          </div>

          <Button type="submit" className="w-full bg-blue-700 hover:bg-blue-800 font-bold" disabled={loading}>
            {loading ? <Loader2 className="animate-spin" /> : (isSignUp ? "S'inscrire et poster" : "Se connecter")}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm">
          <button 
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-blue-700 hover:underline font-medium"
          >
            {isSignUp ? "J'ai déjà un compte" : "Je n'ai pas de compte, m'inscrire"}
          </button>
        </div>
      </div>
      
      <p className="mt-8 text-sm text-slate-400">
        Vous êtes un élève ? <Link href="/login" className="text-blue-600 hover:underline">Connectez-vous ici</Link>
      </p>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}