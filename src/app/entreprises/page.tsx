import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Building2, CheckCircle, Users, ArrowRight } from "lucide-react"

export default function EntreprisesLandingPage() {
  return (
    <div className="min-h-screen bg-white font-sans text-slate-900">
      
      {/* HEADER PRO (Style Indeed) */}
      <nav className="border-b border-slate-200 py-4">
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl text-slate-900">
            <Building2 className="text-blue-700" />
            CitéTalents <span className="text-slate-500 font-normal">Entreprises</span>
          </Link>
          <div className="flex gap-4">
            <Link href="/entreprises/login">
              <Button variant="ghost" className="text-blue-700 font-bold hover:bg-blue-50">
                Se connecter
              </Button>
            </Link>
            <Link href="/entreprises/login?mode=signup">
              <Button className="bg-blue-700 hover:bg-blue-800 text-white font-bold">
                Poster une offre
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <main className="max-w-7xl mx-auto px-6 py-20 flex flex-col-reverse md:flex-row items-center gap-12">
        
        {/* Texte */}
        <div className="flex-1 space-y-6">
          <h1 className="text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
            Recrutez votre futur stagiaire. <br/>
            <span className="text-blue-700">Rapidement.</span>
          </h1>
          <p className="text-lg text-slate-600 max-w-lg">
            Aidez un jeune de votre commune à découvrir sa voie. Publiez votre offre de stage de 3ème en 2 minutes et recevez des candidatures motivées.
          </p>
          <div className="flex gap-4 pt-4">
            <Link href="/entreprises/login?mode=signup">
              <Button size="lg" className="bg-blue-700 hover:bg-blue-800 text-white px-8 h-12 text-lg font-bold">
                Poster une offre gratuitement
              </Button>
            </Link>
          </div>
        </div>

        {/* Image (Placeholder visuel) */}
        <div className="flex-1">
          <div className="bg-slate-100 rounded-2xl p-8 border border-slate-200 shadow-xl rotate-2 hover:rotate-0 transition-transform duration-500">
            {/* Simulation d'une carte candidat */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 mb-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold">L</div>
                <div>
                  <div className="font-bold">Lucas M.</div>
                  <div className="text-xs text-slate-500">Collège Jean Moulin</div>
                </div>
              </div>
              <p className="text-sm text-slate-600">"Passionné par l'informatique, je cherche un stage pour découvrir le métier de développeur..."</p>
            </div>
             <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 opacity-75 scale-95">
              <div className="flex items-center gap-3 mb-3">
                <div className="h-10 w-10 bg-purple-100 rounded-full flex items-center justify-center text-purple-700 font-bold">S</div>
                <div>
                  <div className="font-bold">Sarah B.</div>
                  <div className="text-xs text-slate-500">Collège Victor Hugo</div>
                </div>
              </div>
               <p className="text-sm text-slate-600">"Je voudrais observer le fonctionnement d'une boulangerie artisanale..."</p>
            </div>
          </div>
        </div>
      </main>

      {/* ARGUMENTS */}
      <section className="bg-slate-50 py-20 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">Pourquoi accueillir un stagiaire ?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <Users className="h-10 w-10 text-blue-700 mb-4" />
              <h3 className="font-bold text-xl mb-2">Transmettre votre passion</h3>
              <p className="text-slate-600">Faites découvrir votre métier aux talents de demain.</p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <CheckCircle className="h-10 w-10 text-blue-700 mb-4" />
              <h3 className="font-bold text-xl mb-2">Impact Local</h3>
              <p className="text-slate-600">Renforcez votre lien avec la commune et les établissements scolaires.</p>
            </div>
             <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <ArrowRight className="h-10 w-10 text-blue-700 mb-4" />
              <h3 className="font-bold text-xl mb-2">Simple & Rapide</h3>
              <p className="text-slate-600">Convention pré-remplie, gestion des candidatures en ligne.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}