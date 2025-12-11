'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Button } from "@/components/ui/button"
import { Loader2, CheckCircle, Send } from "lucide-react"

export default function BoutonPostuler({ internshipId }: { internshipId: string }) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')

  const handlePostuler = async (e: React.MouseEvent) => {
    e.preventDefault() // Empêche le clic de traverser vers le lien de la carte
    e.stopPropagation()
    
    setStatus('loading')
    
    // 1. Vérif User
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      alert("Connecte-toi pour postuler !")
      setStatus('idle')
      return
    }

    // 2. Envoi Candidature
    const { error } = await supabase
      .from('candidatures')
      .insert([
        { 
          internship_id: internshipId, 
          user_id: user.id,
          status: 'envoyee'
        }
      ])

    if (error) {
      console.error(error)
      setStatus('error')
    } else {
      setStatus('success')
    }
  }

  if (status === 'success') {
    return (
      <Button disabled className="w-full bg-green-100 text-green-700 hover:bg-green-100 border-green-200">
        <CheckCircle className="mr-2 h-4 w-4" /> Déjà postulé
      </Button>
    )
  }

  return (
    <Button 
      onClick={handlePostuler}
      disabled={status === 'loading'}
      className={`w-full ${status === 'error' ? 'bg-red-500' : 'bg-blue-600 hover:bg-blue-700'}`}
    >
      {status === 'loading' ? (
        <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Envoi...</>
      ) : (
        <><Send className="mr-2 h-4 w-4" /> Postuler direct</>
      )}
    </Button>
  )
}