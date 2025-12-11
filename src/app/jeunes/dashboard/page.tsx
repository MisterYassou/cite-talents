"use client";

import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Building2,
  Heart,
  Trash2,
  ArrowRight,
  Loader2,
  FileText,
  ArrowLeft,
  MessageCircle,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function StudentDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState<any[]>([]);
  const [savedOffers, setSavedOffers] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      // 1. Candidatures
      const { data: apps } = await supabase
        .from("applications")
        .select("*, internships(id, title, company_name, location)")
        .eq("student_id", user.id)
        .order("created_at", { ascending: false });

      if (apps) setApplications(apps);

      // 2. Favoris (user_id)
      const { data: saved } = await supabase
        .from("saved_internships")
        .select("id, internship_id, internships(*)")
        .eq("user_id", user.id);

      if (saved) setSavedOffers(saved);

      setLoading(false);
    };

    fetchData();
  }, [router]);

  // Retirer un favori
  const removeFavorite = async (id: string) => {
    await supabase.from("saved_internships").delete().eq("id", id);
    setSavedOffers((prev) => prev.filter((s) => s.id !== id));
  };

  // Badge de statut
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "accepted":
        return (
          <Badge className="bg-green-100 text-green-700 hover:bg-green-200 border-none">
            Acceptée 🎉
          </Badge>
        );
      case "rejected":
        return (
          <Badge className="bg-red-100 text-red-700 hover:bg-red-200 border-none">
            Refusée
          </Badge>
        );
      default:
        return (
          <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-200 border-none">
            En attente ⏳
          </Badge>
        );
    }
  };

  if (loading)
    return (
      <div className="flex h-screen justify-center items-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* NAVBAR */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-4 justify-between">
          <div className="flex items-center gap-4">
            <Link href="/jeunes/search">
              <Button
                variant="ghost"
                size="sm"
                className="gap-2 text-slate-600"
              >
                <ArrowLeft className="h-4 w-4" /> Retour aux offres
              </Button>
            </Link>
            <span className="font-bold text-xl text-slate-900">Mon Espace</span>
          </div>

          <Button
            variant="ghost"
            className="text-slate-600 hover:text-red-600"
            onClick={async () => {
              await supabase.auth.signOut();
              router.push("/");
            }}
          >
            Se déconnecter
          </Button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-slate-900">Mon Espace</h1>
          {/* LIEN MON CV */}
          <Link href="/jeunes/cv">
            <Button
              variant="outline"
              className="gap-2 font-medium border-primary text-primary hover:bg-blue-50"
            >
              <FileText className="h-4 w-4" /> Mon CV
            </Button>
          </Link>
        </div>

        <Tabs defaultValue="candidatures" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8 h-auto p-1 bg-white border border-slate-200 rounded-xl">
            <TabsTrigger
              value="candidatures"
              className="py-3 text-base data-[state=active]:bg-primary data-[state=active]:text-white rounded-lg"
            >
              Candidatures ({applications.length})
            </TabsTrigger>
            <TabsTrigger
              value="favoris"
              className="py-3 text-base data-[state=active]:bg-primary data-[state=active]:text-white rounded-lg"
            >
              Favoris ({savedOffers.length})
            </TabsTrigger>
            <TabsTrigger
              value="messages"
              className="py-3 text-base data-[state=active]:bg-primary data-[state=active]:text-white rounded-lg"
            >
              Messages (Simulé)
            </TabsTrigger>
          </TabsList>

          {/* ONGLET 1 : CANDIDATURES */}
          <TabsContent value="candidatures" className="space-y-4">
            {applications.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
                <FileText className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 mb-4">
                  Vous n&apos;avez pas encore postulé.
                </p>
                <Link href="/jeunes/search">
                  <Button>Trouver un stage</Button>
                </Link>
              </div>
            ) : (
              applications.map((app) => (
                <Card
                  key={app.id}
                  className="flex flex-col md:flex-row items-start md:items-center p-4 gap-4 shadow-sm"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-lg text-slate-900">
                        {app.internships?.title || "Offre supprimée"}
                      </h3>
                      {getStatusBadge(app.status)}
                    </div>
                    <p className="text-sm text-slate-500">
                      {app.internships?.company_name} • Envoyé le{" "}
                      {new Date(app.created_at).toLocaleDateString("fr-FR")}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      Étape :{" "}
                      {app.status === "accepted"
                        ? "Acceptée ✅"
                        : app.status === "rejected"
                        ? "Refusée ❌"
                        : "En attente de réponse 🕒"}
                    </p>
                  </div>
                  <Button variant="outline" className="gap-2">
                    <MessageCircle className="h-4 w-4" /> Discussion
                  </Button>
                </Card>
              ))
            )}
          </TabsContent>

          {/* ONGLET 2 : FAVORIS */}
          <TabsContent value="favoris" className="grid gap-4 md:grid-cols-2">
            {savedOffers.length === 0 ? (
              <div className="col-span-full text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
                <Heart className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500">Aucune offre enregistrée.</p>
              </div>
            ) : (
              savedOffers.map((saved) => (
                <Card
                  key={saved.id}
                  className="flex flex-col hover:shadow-md transition-shadow"
                >
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg line-clamp-1">
                      {saved.internships?.title || "Offre supprimée"}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-1">
                      <Building2 className="h-3 w-3" />
                      {saved.internships?.company_name || "Entreprise"}
                    </CardDescription>
                  </CardHeader>

                  <CardFooter className="pt-2 mt-auto flex justify-between">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFavorite(saved.id)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4 mr-1" /> Retirer
                    </Button>

                    <Link href={`/jeunes/stage/${saved.internship_id}`}>
                      <Button size="sm" className="gap-1">
                        Voir l&apos;offre <ArrowRight className="h-3 w-3" />
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              ))
            )}
          </TabsContent>

          {/* ONGLET 3 : MESSAGES */}
          <TabsContent value="messages">
            <Card>
              <CardContent className="py-12 text-center">
                <MessageCircle className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-slate-700">Messagerie</h3>
                <p className="text-slate-500 mb-6">
                  Retrouvez ici vos échanges avec les recruteurs.
                </p>
                <p className="text-xs text-slate-400">
                  Pour démarrer une discussion, il faut qu&apos;une entreprise
                  vous ait accepté(e) ou qu&apos;elle vous envoie un premier
                  message.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
