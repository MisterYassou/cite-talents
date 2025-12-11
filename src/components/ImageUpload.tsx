'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Button } from "@/components/ui/button"
import { Loader2, Image as ImageIcon, X } from "lucide-react"
import Image from 'next/image'

interface ImageUploadProps {
  onUpload: (url: string) => void
  currentImage?: string
}

export default function ImageUpload({ onUpload, currentImage }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState<string | null>(currentImage || null)

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true)

      if (!event.target.files || event.target.files.length === 0) {
        throw new Error('Vous devez sélectionner une image à uploader.')
      }

      const file = event.target.files[0]
      // Création d'un nom unique pour éviter les conflits (timestamp + nom)
      const fileExt = file.name.split('.').pop()
      const fileName = `${Math.random()}.${fileExt}`
      const filePath = `${fileName}`

      // Upload vers le bucket 'logos'
      const { error: uploadError } = await supabase.storage
        .from('logos')
        .upload(filePath, file)

      if (uploadError) {
        throw uploadError
      }

      // Récupération de l'URL publique
      const { data } = supabase.storage.from('logos').getPublicUrl(filePath)
      
      setPreview(data.publicUrl)
      onUpload(data.publicUrl) // On renvoie l'URL au parent

    } catch (error: any) {
      alert(error.message)
    } finally {
      setUploading(false)
    }
  }

  const handleRemove = () => {
      setPreview(null)
      onUpload('') // On vide l'URL
  }

  return (
    <div className="flex flex-col gap-4">
      {preview ? (
        <div className="relative w-32 h-32 rounded-lg overflow-hidden border border-slate-200 group">
            <Image 
                src={preview} 
                alt="Logo preview" 
                fill 
                className="object-cover" 
            />
            <button 
                onClick={handleRemove}
                className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                type="button"
            >
                <X className="h-3 w-3" />
            </button>
        </div>
      ) : (
        <div className="flex items-center gap-4">
            <label htmlFor="logo-upload" className="cursor-pointer">
                <div className="flex items-center justify-center w-32 h-32 border-2 border-dashed border-slate-300 rounded-lg hover:bg-slate-50 transition-colors text-slate-400 flex-col gap-2">
                    {uploading ? <Loader2 className="animate-spin h-6 w-6" /> : <ImageIcon className="h-8 w-8" />}
                    <span className="text-xs font-medium">{uploading ? "Envoi..." : "Ajouter logo"}</span>
                </div>
                <input
                    id="logo-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleUpload}
                    disabled={uploading}
                    className="hidden"
                />
            </label>
            <div className="text-xs text-slate-500">
                <p>Format JPG ou PNG.</p>
                <p>Max 2 Mo.</p>
            </div>
        </div>
      )}
    </div>
  )
}