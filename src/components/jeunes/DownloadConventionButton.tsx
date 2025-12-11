'use client'

import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"
import { jsPDF } from "jspdf"

// C'est ici que l'erreur se corrige : on ajoute 'dates'
interface ConventionProps {
  studentName: string
  companyName: string
  companyAddress: string
  sector: string
  dates: string // <--- La ligne manquante
}

export default function DownloadConventionButton({ 
  studentName, 
  companyName, 
  companyAddress,
  sector,
  dates 
}: ConventionProps) {

  const generatePDF = () => {
    const doc = new jsPDF()

    // --- EN-TÊTE ---
    doc.setFontSize(22)
    doc.setTextColor(22, 101, 192) // Bleu
    doc.text("CitéTalents", 20, 20)
    
    doc.setFontSize(10)
    doc.setTextColor(100)
    doc.text("Plateforme de stages de 3ème", 20, 26)

    // Ligne de séparation
    doc.setDrawColor(200)
    doc.line(20, 35, 190, 35)

    // --- TITRE ---
    doc.setFontSize(16)
    doc.setTextColor(0)
    doc.text("CONVENTION DE STAGE", 105, 50, { align: "center" })
    doc.setFontSize(10)
    doc.text("Séquence d'observation en milieu professionnel", 105, 56, { align: "center" })

    // --- CADRE ENTREPRISE ---
    doc.setFillColor(245, 247, 250) // Gris clair
    doc.rect(20, 70, 170, 45, "F")
    
    doc.setFontSize(12)
    doc.setTextColor(22, 101, 192)
    doc.text("L'ENTREPRISE D'ACCUEIL", 25, 80)
    
    doc.setFontSize(11)
    doc.setTextColor(0)
    doc.text(`Nom : ${companyName}`, 25, 90)
    doc.text(`Secteur : ${sector}`, 25, 98)
    doc.text(`Adresse : ${companyAddress}`, 25, 106)

    // --- CADRE ÉLÈVE ---
    doc.rect(20, 125, 170, 35, "F")
    
    doc.setFontSize(12)
    doc.setTextColor(22, 101, 192)
    doc.text("LE STAGIAIRE", 25, 135)
    
    doc.setFontSize(11)
    doc.setTextColor(0)
    doc.text(`Identité : ${studentName}`, 25, 145)
    // Utilisation de la variable dates
    doc.text(`Dates du stage : ${dates}`, 25, 153)

    // --- TEXTE JURIDIQUE ---
    doc.setFontSize(10)
    doc.text("Article 1 : L'élève observera le fonctionnement de l'entreprise.", 20, 180)
    doc.text("Article 2 : La durée de la présence est limitée à 30h/semaine.", 20, 190)

    // --- SIGNATURES ---
    doc.line(20, 220, 190, 220)
    doc.text("Signature Élève", 30, 230)
    doc.text("Cachet Entreprise", 130, 230)
    
    doc.setFontSize(8)
    doc.setTextColor(150)
    doc.text("Document généré automatiquement.", 105, 280, { align: "center" })

    doc.save(`Convention_${companyName}.pdf`)
  }

  return (
    <Button 
      onClick={generatePDF} 
      variant="outline" 
      size="sm"
      className="bg-white border-green-200 text-green-700 hover:bg-green-50 gap-2 w-full sm:w-auto"
    >
      <Download className="h-4 w-4" />
      Télécharger la convention
    </Button>
  )
}