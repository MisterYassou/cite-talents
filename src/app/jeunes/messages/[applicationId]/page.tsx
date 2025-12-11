"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
// ON CHANGE L'IMPORT ICI : On utilise la librairie standard
import { createClient } from "@supabase/supabase-js";

interface Message {
  id: string;
  content: string;
  created_at: string;
  sender_id: string;
}

// Initialisation directe du client (plus robuste)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default function MessagesPage() {
  const params = useParams();
  // Sécurisation : on s'assure que applicationId est bien une chaine de caractères
  const applicationId = Array.isArray(params.applicationId) 
    ? params.applicationId[0] 
    : params.applicationId;
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!applicationId) return;

    const fetchMessages = async () => {
      try {
        const { data, error } = await supabase
          .from("messages")
          .select("*")
          .eq("application_id", applicationId)
          .order("created_at", { ascending: true });

        if (error) throw error;
        if (data) setMessages(data as Message[]);
      } catch (error) {
        console.error("Erreur chargement:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();

    // Abonnement Temps Réel
    const channel = supabase
      .channel('realtime-messages')
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'messages',
        filter: `application_id=eq.${applicationId}`
      }, (payload: any) => {
        setMessages((current) => [...current, payload.new as Message]);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [applicationId]); // On a retiré 'supabase' des dépendances car il est défini en dehors

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !applicationId) return;

    try {
      setSending(true);

      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        alert("Vous devez être connecté");
        return;
      }

      const { error } = await supabase
        .from("messages")
        .insert({
          content: newMessage,
          application_id: applicationId,
          sender_id: user.id,
        });

      if (error) throw error;

      setNewMessage(""); 
      
    } catch (error) {
      console.error("Erreur envoi:", error);
      alert("Erreur lors de l'envoi.");
    } finally {
      setSending(false);
    }
  };

  if (loading) return <div className="p-8">Chargement...</div>;

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] max-w-2xl mx-auto p-4">
      <h1 className="text-xl font-bold mb-4">Conversation</h1>

      <div className="flex-1 overflow-y-auto bg-gray-50 p-4 rounded-lg mb-4 space-y-4 border">
        {messages.length === 0 ? (
          <p className="text-gray-500 text-center">Aucun message.</p>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className="bg-white p-3 rounded shadow-sm">
              <p>{msg.content}</p>
              <span className="text-xs text-gray-400">
                {new Date(msg.created_at).toLocaleString()}
              </span>
            </div>
          ))
        )}
      </div>

      <form onSubmit={sendMessage} className="flex gap-2">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Message..."
          className="flex-1 p-2 border rounded"
          disabled={sending}
        />
        <button
          type="submit"
          disabled={sending || !newMessage.trim()}
          className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
        >
          {sending ? "..." : "Envoyer"}
        </button>
      </form>
    </div>
  );
}