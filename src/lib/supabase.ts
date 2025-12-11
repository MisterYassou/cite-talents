import { createClient } from '@supabase/supabase-js'

// On récupère les clés qu'on a mises dans le fichier .env.local
// Si elles manquent, on met une URL valide "bidon" pour éviter le crash immédiat (Internal Server Error)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://exemple.supabase.co'
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'cle-exemple'

export const supabase = createClient(supabaseUrl, supabaseKey)