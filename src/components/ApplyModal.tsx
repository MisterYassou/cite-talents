'use client'

import { useState } from 'react'
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { supabase } from "@/lib/supabase"
import { Loader2, Send } from "lucide-react"
import { useRouter } from 'next/navigation'

interface ApplyModalProps {
  internshipId: string
  internshipTitle: string
}

export function ApplyModal({ internshipId, internshipTitle }: ApplyModalProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const router = useRouter()

  const handleApply = async () => {
    try {
      setLoading(true)
      
      // 1. Qui est connecté ?
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        alert("Tu dois être connecté pour postuler !")
        router.push('/login')
        return
      }

      // 2. Envoi de la candidature
      const { error } = await supabase
        .from('applications')
        .insert({
          internship_id: internshipId,
          student_id: user.id,
          message: message,
          status: 'pending'
        })

      if (error) throw error

      // 3. Succès
      alert("Candidature envoyée ! L'entreprise te répondra bientôt.")
      setOpen(false)
      setMessage('')

    } catch (error: any) {
      console.error('Erreur:', error)
      alert("Erreur : " + error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-primary hover:bg-blue-700 text-white px-8 py-6 text-lg h-auto w-full md:w-auto shadow-lg shadow-blue-900/20">
          Postuler maintenant
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Postuler à : {internshipTitle}</DialogTitle>
          <DialogDescription>
            Écris un petit message pour te présenter et expliquer pourquoi ce stage t'intéresse.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="message">Ta motivation</Label>
            <Textarea
              id="message"
              placeholder="Bonjour, je suis en 3ème au collège..."
              className="col-span-3 h-32"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button type="submit" onClick={handleApply} disabled={loading} className="w-full bg-primary">
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
            Envoyer ma candidature
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}