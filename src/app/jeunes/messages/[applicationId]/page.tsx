'use client'

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Loader2, Send } from "lucide-react";
import Link from "next/link";

interface Message {
  id: string;
  application_id: string;
  sender_id: string;
  content: string;
  created_at: string;
}

export default function ConversationPage() {
  const params = useParams();
  const router = useRouter();
  const applicationId = params.applicationId as string;

  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [content, setContent] = useState("");
  const [userId, setUserId] = useState<string | null>(null);

  // 1) Récupérer l'utilisateur
  useEffect(() => {
    const fetchUser = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) {
        router.push("/login");
        return;
      }
      setUserId(data.user.id);
    };
    fetchUser();
  }, [router]);

  // 2) Charger les messages
  useEffect(() => {
    const fetchMessages = async () => {
      if (!applicationId) return;
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from("messages")
          .select("*")
          .eq("application_id", applicationId)
          .order("created_at", { ascending: true });

        if (error) {
          console.error("Erreur chargement messages:", error);
          return;
        }

        setMessages(data || []);
      } catch (err) {
        console.error("Erreur inattendue messages:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [applicationId]);

  // 3) Envoyer un message
  const sendMessage = async () => {
    if (!userId) {
      alert("Tu dois être connecté pour envoyer un message.");
      return;
    }
    if (!content.trim()) return;

    try:
      setSending(true);

      const { data, error } = await supabase
        .from("messages")
        .insert({
          application_id: applicationId,
          sender_id: userId,
          content: content.trim(),
        })
        .select()
        .single();

      if (error) {
        console.error("Erreur envoi message:", error);
        return;
      }

      // On ajoute le message à la liste
      setMessages((prev) => [...prev, data]);
      setContent("");
    } catch (err) {
      console.error("Erreur inattendue envoi:", err);
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Header */}
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-4">
          <Link href="/jeunes/dashboard">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-lg font-bold text-slate-900">
            Discussion avec l&apos;entreprise
          </h1>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-4 py-6">
        <Card className="h-[70vh] flex flex-col">
          <CardHeader>
            <CardTitle className="text-base">
              Messages liés à ta candidature
            </CardTitle>
          </CardHeader>

          <CardContent className="flex-1 flex flex-col gap-4 overflow-y-auto border-t border-slate-100 pt-4">
            {messages.length === 0 ? (
              <p className="text-sm text-slate-500 text-center mt-10">
                Aucun message pour l&apos;instant. Tu peux envoyer le premier !
              </p>
            ) : (
              messages.map((msg) => {
                const isMe = msg.sender_id === userId;
                return (
                  <div
                    key={msg.id}
                    className={`flex mb-2 ${
                      isMe ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[70%] rounded-2xl px-3 py-2 text-sm ${
                        isMe
                          ? "bg-primary text-white rounded-br-none"
                          : "bg-slate-100 text-slate-900 rounded-bl-none"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                      <p className="text-[10px] opacity-70 mt-1 text-right">
                        {new Date(msg.created_at).toLocaleString("fr-FR", {
                          hour: "2-digit",
                          minute: "2-digit",
                          day: "2-digit",
                          month: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Zone de saisie */}
        <div className="mt-4 flex gap-2">
          <Textarea
            placeholder="Écris ton message ici..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="flex-1 resize-none"
            rows={2}
          />
          <Button
            onClick={sendMessage}
            disabled={sending || !content.trim()}
            className="h-auto px-4 flex flex-col justify-center gap-1"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span className="text-xs">Envoyer</span>
          </Button>
        </div>
      </main>
    </div>
  );
}
