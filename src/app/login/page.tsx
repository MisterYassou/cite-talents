'use client'

import { useState, Suspense } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Building2, Loader2, ArrowLeft, Eye, EyeOff, User } from "lucide-react"
import { supabase } from "@/lib/supabase"
import Link from "next/link"
import { useRouter } from 'next/navigation'

function LoginContent() {
  const router = useRouter()
  
  // États simplifiés : on gère uniquement le cas "Élève"
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  // Connexion Sociale (Google/Apple) -> Redirection Espace Jeunes
  const handleOAuthLogin = async (provider: 'google' | 'apple') => {
    try {
      setLoading(true)
      const { error } = await supabase.auth.signInWithOAuth({
        provider: provider,
        options: { 
          redirectTo: `${window.location.origin}/jeunes/dashboard`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          }
        },
      })
      if (error) throw error
    } catch (error: any) {
      console.error('Erreur OAuth:', error)
      setErrorMsg("Impossible de se connecter avec " + provider + ".")
      setLoading(false)
    }
  }

  // Connexion Email + Mot de Passe
  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg(null)
    setSuccessMsg(null)

    try {
      if (isSignUp) {
        // --- INSCRIPTION (Force le rôle 'jeune') ---
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { 
            data: { role: 'jeune' }, 
            emailRedirectTo: `${window.location.origin}/jeunes/profile` 
          }
        })
        
        if (error) throw error

        // On sécurise le rôle dans la table profiles
        if (data.user) {
           await supabase.from('profiles').upsert({ id: data.user.id, role: 'jeune' })
        }

        if (data.user && !data.session) {
           setSuccessMsg("Compte créé ! Vérifie tes emails pour valider.")
        } else {
           router.push('/jeunes/profile')
        }

      } else {
        // --- CONNEXION ---
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        
        if (error) throw error
        
        // Redirection directe vers le dashboard Jeunes
        router.push('/jeunes/dashboard') 
      }

    } catch (error: any) {
      if (error.message.includes("Invalid login credentials")) {
        setErrorMsg("Email ou mot de passe incorrect.")
      } else if (error.message.includes("User already registered")) {
        setErrorMsg("Cet email est déjà utilisé. Connectez-vous.")
      } else {
        setErrorMsg(error.message)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative font-sans">
      
      {/* Bouton Retour Accueil */}
      <Link href="/" className="absolute top-8 left-8">
        <Button variant="ghost" className="gap-2 text-slate-600 hover:bg-white">
           <ArrowLeft className="h-4 w-4" /> Accueil
        </Button>
      </Link>

      <div className="w-full max-w-md space-y-6">
        
        {/* En-tête */}
        <div className="text-center">
          <Link href="/" className="inline-flex justify-center items-center gap-2 mb-8">
             <Building2 className="h-8 w-8 text-primary" />
             <span className="text-2xl font-bold text-primary">CitéTalents</span>
          </Link>
          
          {/* Icône User simple (Plus de Tabs) */}
          <div className="flex justify-center mb-4">
            <div className="bg-blue-100 text-blue-700 p-3 rounded-full">
                <User className="h-8 w-8" />
            </div>
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            {isSignUp ? "Inscription Candidat" : "Connexion Candidat"}
          </h1>
          <p className="text-slate-500 mt-2 text-sm">
            {isSignUp ? "Crée ton profil pour trouver ton stage de 3ème." : "Accède à tes candidatures et favoris."}
          </p>
        </div>

        <Card className="border border-slate-200 shadow-xl rounded-xl">
          <CardContent className="pt-6">
            
            {/* BOUTONS SOCIAUX */}
            <div className="flex flex-col gap-3">
              <Button variant="outline" onClick={() => handleOAuthLogin('google')} className="w-full h-11 text-sm font-medium text-slate-700 border-slate-300 hover:bg-slate-50 flex items-center justify-center gap-3">
                <span className="font-bold text-blue-500">G</span> Continuer avec Google
              </Button>
            </div>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-300" /></div>
              <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-slate-500 font-medium">Ou avec email</span></div>
            </div>

            {errorMsg && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-5 text-center font-medium">{errorMsg}</div>}
            {successMsg && <div className="bg-green-50 text-green-700 p-4 rounded-lg text-sm mb-5 text-center font-medium">{successMsg}</div>}

            {!successMsg && (
              <form onSubmit={handleAuth} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 uppercase">Adresse email</label>
                  <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 border-slate-300 focus-visible:ring-2 focus-visible:ring-offset-0 focus-visible:ring-primary" placeholder="eleve@college.fr" />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 uppercase">Mot de passe</label>
                  <div className="relative">
                    <Input type={showPassword ? "text" : "password"} required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 border-slate-300 focus-visible:ring-2 focus-visible:ring-offset-0 focus-visible:ring-primary pr-10" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3 text-slate-400 hover:text-slate-600">
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                <Button type="submit" className="w-full h-11 text-base font-bold shadow-sm mt-2 transition-colors bg-primary hover:bg-blue-700" disabled={loading}>
                  {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : (isSignUp ? "Créer mon compte" : "Se connecter")}
                </Button>
              </form>
            )}

            <div className="mt-6 text-center text-sm">
              <span className="text-slate-500">
                {isSignUp ? "Déjà un compte ?" : "Nouveau sur CitéTalents ?"}
              </span>
              <button 
                type="button"
                onClick={() => { setIsSignUp(!isSignUp); setErrorMsg(null); setSuccessMsg(null); }}
                className="ml-2 font-bold hover:underline text-primary"
              >
                {isSignUp ? "Se connecter" : "Créer un compte"}
              </button>
            </div>

          </CardContent>
        </Card>
        
        {/* Lien Mairie (Optionnel, utile pour les élus) */}
        <div className="text-center mt-6">
            <Link href="/mairie/login" className="text-xs text-slate-400 hover:text-slate-600 hover:underline">
                Accès réservé Mairie
            </Link>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="h-screen w-full flex items-center justify-center">Chargement...</div>}>
      <LoginContent />
    </Suspense>
  )
}