"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Search, MapPin, Building2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function Home() {
  const [user, setUser] = useState<any | null>(null);

  useEffect(() => {
    const loadUser = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data.user ?? null);
    };
    loadUser();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <div className="bg-white text-slate-900 flex flex-col min-h-screen font-sans">
      
      {/* --- NAVIGATION (HEADER) --- */}
      <nav className="border-b border-slate-200 py-3 sticky top-0 bg-white z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer">
            <Building2 className="text-primary h-7 w-7" />
            <span className="text-xl font-bold tracking-tight text-primary">
              CitéTalents
            </span>
          </div>

          {/* Menu Droite */}
          <div className="flex items-center gap-4 md:gap-6 text-sm font-medium">
            {/* Lien Espace Entreprise */}
            <Link
              href="/entreprises"
              className="hidden md:flex items-center gap-1 text-slate-600 hover:text-primary transition-colors"
            >
              Espace Entreprises
            </Link>

            <div className="h-4 w-px bg-slate-300 hidden md:block" />

            {/* Si connecté : Mon Espace + Déconnexion */}
            {user && (
              <>
                <Link href="/jeunes/dashboard">
                  <Button
                    variant="outline"
                    className="hidden sm:flex border-primary text-primary hover:bg-blue-50 h-9 px-4"
                  >
                    Mon Espace
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  className="text-slate-600 hover:text-red-600"
                  onClick={handleLogout}
                >
                  Se déconnecter
                </Button>
              </>
            )}

            {/* Si pas connecté : Connexion + Inscription */}
            {!user && (
              <>
                <Link
                  href="/login"
                  className="text-primary font-semibold hover:underline"
                >
                  Connexion
                </Link>
                <Link href="/jeunes/profile">
                  <Button className="hidden sm:flex bg-primary hover:bg-blue-700 text-white h-9 px-4">
                    S'inscrire
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* --- SECTION HÉRO (RECHERCHE CENTRALE) --- */}
      <main className="flex-grow flex flex-col items-center justify-center pt-16 pb-24 px-4 sm:px-6 bg-white">
        <div className="w-full max-w-4xl space-y-8">
          <h1 className="text-3xl md:text-5xl font-bold text-center text-slate-900 tracking-tight">
            Le stage de 3ème commence <span className="text-primary">ici</span>.
          </h1>

          {/* BARRE DE RECHERCHE */}
          <div className="bg-white p-2 rounded-xl shadow-xl border border-slate-200 flex flex-col md:flex-row gap-2 md:gap-0 md:items-center">
            {/* QUOI */}
            <div className="flex-1 flex items-center px-4 h-12 md:h-14 bg-slate-50 md:bg-transparent rounded-lg md:rounded-none">
              <Search className="text-slate-400 h-5 w-5 mr-3 shrink-0" />
              <div className="flex-1 w-full">
                <label
                  htmlFor="what"
                  className="block text-xs font-bold text-slate-700 ml-1"
                >
                  Quoi
                </label>
                <input
                  id="what"
                  type="text"
                  placeholder="Métier, mots-clés (ex: Boulanger)"
                  className="w-full bg-transparent border-none outline-none text-slate-900 placeholder-slate-400 text-sm md:text-base font-medium truncate p-0 focus:ring-0"
                />
              </div>
            </div>

            {/* Séparateur */}
            <div className="hidden md:block w-px h-10 bg-slate-200 mx-2" />

            {/* OÙ */}
            <div className="flex-1 flex items-center px-4 h-12 md:h-14 bg-slate-50 md:bg-transparent rounded-lg md:rounded-none">
              <MapPin className="text-slate-400 h-5 w-5 mr-3 shrink-0" />
              <div className="flex-1 w-full">
                <label
                  htmlFor="where"
                  className="block text-xs font-bold text-slate-700 ml-1"
                >
                  Où
                </label>
                <input
                  id="where"
                  type="text"
                  placeholder="Ville ou code postal"
                  defaultValue="Ma Commune"
                  className="w-full bg-transparent border-none outline-none text-slate-900 placeholder-slate-400 text-sm md:text-base font-medium truncate p-0 focus:ring-0"
                />
              </div>
            </div>

            {/* BOUTON RECHERCHER */}
            <Link href="/jeunes/search" className="contents">
              <Button className="w-full md:w-auto bg-primary hover:bg-blue-700 text-white font-bold h-12 md:h-14 px-8 rounded-lg shadow-md md:ml-2 text-base">
                Rechercher
              </Button>
            </Link>
          </div>

          {/* TAGS */}
          <div className="text-center pt-8">
            <p className="text-sm text-slate-500 mb-4 font-medium">
              Recherches populaires :
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {["🏥 Santé", "💻 Informatique", "🥖 Artisanat", "🏛️ Mairie"].map(
                (tag) => (
                  <Link href="/jeunes/search" key={tag}>
                    <span className="px-4 py-2 bg-slate-100 text-slate-700 rounded-full text-sm font-medium hover:bg-slate-200 cursor-pointer transition-colors block">
                      {tag}
                    </span>
                  </Link>
                )
              )}
            </div>
          </div>

          {/* BANDEAU EMPLOYEUR */}
          <div className="mt-12 p-6 bg-slate-50 border border-slate-200 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-lg text-slate-900">
                Vous êtes une entreprise locale ?
              </h3>
              <p className="text-slate-600 text-sm">
                Aidez un jeune à trouver sa voie. C'est gratuit et simple.
              </p>
            </div>
            {/* Lien vers la Landing Page Entreprise */}
            <Link href="/entreprises">
              <Button
                variant="outline"
                className="border-2 border-primary text-primary font-semibold hover:bg-primary hover:text-white transition-colors h-auto py-2.5 px-6"
              >
                Accès Recruteur
              </Button>
            </Link>
          </div>
        </div>
      </main>

      {/* --- FOOTER --- */}
      <footer className="bg-white border-t border-slate-100 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-slate-500">
          <div className="flex justify-center gap-6 mb-4">
            <a href="#" className="hover:underline">
              Aide
            </a>
            <a href="#" className="hover:underline">
              Sécurité
            </a>
            <a href="#" className="hover:underline">
              Mentions légales
            </a>
            
            {/* 👇 LIEN CACHÉ MAIRIE 👇 */}
            <Link href="/mairie/login" className="hover:underline text-slate-300 hover:text-blue-900 transition-colors">
              Administration
            </Link>
          </div>
          <p>© 2025 CitéTalents - Une initiative pour notre jeunesse.</p>
        </div>
      </footer>
    </div>
  );
}