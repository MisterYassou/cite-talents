'use client'

import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Download, ArrowLeft, Sparkles, Building2 } from "lucide-react"
import Link from "next/link"
import { jsPDF } from "jspdf"

export default function CvGenerator() {
  const [data, setData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    school: '',
    skills: '',
    hobbies: '',
    about: '',
    projects: ''   // 🆕 nouvelle section
  })

  // Fonction pour générer le PDF
  const generatePDF = () => {
    if (!data.firstName || !data.lastName) {
      alert("Veuillez renseigner au moins le prénom et le nom.");
      return;
    }
    
    const doc = new jsPDF()
    
    // --- Configuration du Design du CV ---
    
    // Bandeau gauche (Bleu)
    doc.setFillColor(37, 99, 235) 
    doc.rect(0, 0, 70, 297, 'F')
    
    // Nom & Prénom (dans le bleu)
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(22)
    doc.setFont("helvetica", "bold")
    doc.text(data.firstName, 10, 40)
    doc.text(data.lastName.toUpperCase(), 10, 50)
    
    // Contact (dans le bleu)
    doc.setFontSize(10)
    doc.setFont("helvetica", "normal")
    doc.text(`Email: ${data.email}`, 10, 70)
    doc.text(`Téléphone: ${data.phone}`, 10, 76)
    doc.text(`Adresse (Ville): ${data.school}`, 10, 82)

    // Qualités / Compétences (dans le bleu)
    doc.setFontSize(14)
    doc.setFont("helvetica", "bold")
    doc.text("MES QUALITÉS", 10, 110)
    doc.setFontSize(10)
    doc.setFont("helvetica", "normal")
    const splitSkills = doc.splitTextToSize(data.skills || "", 50)
    doc.text(splitSkills, 10, 120)

    // Centres d'intérêt (dans le bleu)
    doc.setFontSize(14)
    doc.setFont("helvetica", "bold")
    doc.text("CENTRES D'INTÉRÊT", 10, 180)
    doc.setFontSize(10)
    doc.setFont("helvetica", "normal")
    const splitHobbies = doc.splitTextToSize(data.hobbies || "", 50)
    doc.text(splitHobbies, 10, 190)

    // --- COLONNE DROITE (Blanc) ---
    doc.setTextColor(30, 41, 59) // Gris foncé
    
    // Titre
    doc.setFontSize(24)
    doc.setFont("helvetica", "bold")
    doc.text("STAGE D'OBSERVATION", 80, 40)
    doc.setDrawColor(37, 99, 235)
    doc.line(80, 45, 170, 45)

    // Profil / À propos
    doc.setFontSize(14)
    doc.setFont("helvetica", "bold")
    doc.text("QUI SUIS-JE ?", 80, 70)
    
    doc.setFontSize(11)
    doc.setFont("helvetica", "normal")
    const splitAbout = doc.splitTextToSize(data.about || "", 110)
    doc.text(splitAbout, 80, 80)

    // Scolarité
    doc.setFontSize(14)
    doc.setFont("helvetica", "bold")
    doc.text("SCOLARITÉ", 80, 130)
    
    doc.setFontSize(11)
    doc.setFont("helvetica", "bold")
    doc.text("Collège / Lycée " + (data.school || "Actuel"), 80, 140)
    doc.setFont("helvetica", "normal")
    doc.text("Élève en classe de 3ème / 2nde", 80, 146)
    doc.text("Recherche de stage d'observation", 80, 152)

    // 🆕 Projets / engagements
    doc.setFontSize(14)
    doc.setFont("helvetica", "bold")
    doc.text("PROJETS / ENGAGEMENTS", 80, 170)

    doc.setFontSize(11)
    doc.setFont("helvetica", "normal")
    const splitProjects = doc.splitTextToSize(
      data.projects || "Ex: Baby-sitting, aide aux devoirs, club, bénévolat...",
      110
    )
    doc.text(splitProjects, 80, 180)

    // Sauvegarde
    doc.save(`CV_${data.firstName}_${data.lastName}.pdf`)
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/jeunes/dashboard">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
              Mon Premier CV <Sparkles className="text-yellow-500 fill-yellow-500" />
            </h1>
            <p className="text-slate-500">
              Remplis le formulaire et télécharge ton CV pro instantanément.
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Formulaire */}
          <Card>
            <CardHeader>
              <CardTitle>Tes informations</CardTitle>
              <CardDescription>
                Parle de tes forces et de tes passions.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Prénom</Label>
                  <Input
                    placeholder="Thomas"
                    value={data.firstName}
                    onChange={e => setData({ ...data, firstName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Nom</Label>
                  <Input
                    placeholder="Dupont"
                    value={data.lastName}
                    onChange={e => setData({ ...data, lastName: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  placeholder="thomas@email.com"
                  value={data.email}
                  onChange={e => setData({ ...data, email: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>Téléphone</Label>
                <Input
                  placeholder="06 12 34 56 78"
                  value={data.phone}
                  onChange={e => setData({ ...data, phone: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>Ton Collège / Lycée</Label>
                <Input
                  placeholder="Collège Jean Moulin"
                  value={data.school}
                  onChange={e => setData({ ...data, school: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>Tes Qualités (Soft Skills)</Label>
                <Textarea
                  placeholder="Ex: Ponctuel, curieux, aime travailler en équipe, organisé..."
                  value={data.skills}
                  onChange={e => setData({ ...data, skills: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>Tes Loisirs (Sport, Art...)</Label>
                <Textarea
                  placeholder="Ex: Football en club depuis 5 ans, dessin, jeux de stratégie..."
                  value={data.hobbies}
                  onChange={e => setData({ ...data, hobbies: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>Petits projets / engagements</Label>
                <Textarea
                  placeholder="Ex: Baby-sitting, aide aux devoirs, club de robotique, bénévole dans une association..."
                  value={data.projects}
                  onChange={e => setData({ ...data, projects: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>Phrase d'accroche (Qui es-tu ?)</Label>
                <Textarea
                  className="h-24"
                  placeholder="Ex: Élève sérieux et motivé, je cherche un stage pour découvrir le métier d'architecte car j'adore dessiner des plans."
                  value={data.about}
                  onChange={e => setData({ ...data, about: e.target.value })}
                />
              </div>
            </CardContent>
          </Card>

          {/* Info + bouton génération */}
          <div className="space-y-6">
            <Card className="bg-blue-50 border-blue-200">
              <CardHeader>
                <CardTitle className="text-blue-900">
                  À quoi sert ce CV ?
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-blue-800 space-y-2">
                <p>
                  Ce CV montre à l'entreprise que tu es <strong>motivé(e)</strong> et que tu t'es{" "}
                  <strong>préparé(e)</strong>.
                </p>
                <p>
                  Il est adapté pour les stages de découverte, sans expérience
                  professionnelle requise.
                </p>
                <p className="text-xs flex items-center gap-1 mt-3 text-blue-700">
                  <Building2 className="h-4 w-4" /> Un CV pour tous les recruteurs !
                </p>
              </CardContent>
            </Card>

            <div className="sticky top-8">
              <Button
                onClick={generatePDF}
                className="w-full h-16 text-xl bg-slate-900 hover:bg-primary shadow-xl transition-all hover:scale-105"
                disabled={!data.firstName || !data.lastName}
              >
                <Download className="mr-3 h-6 w-6" />
                Télécharger mon CV PDF
              </Button>
              <p className="text-xs text-center text-slate-400 mt-2">
                Le téléchargement démarre immédiatement.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
