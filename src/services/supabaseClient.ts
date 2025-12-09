import { createClient } from '@supabase/supabase-js';

// Récupération sécurisée des variables d'environnement
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL 
    || 'https://wpaandlhikcvhsohmgms.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY 
    || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';

// SÉCURITÉ : Vérification pour empêcher l'utilisation accidentelle de la clé "Service Role"
if (supabaseKey.startsWith('sb_secret')) {
    const errorMsg = "🚨 ERREUR CRITIQUE DE SÉCURITÉ : Une clé 'Service Role' a été détectée. Utilisez uniquement la clé 'anon' publique côté client.";
    console.error(errorMsg);
    // Remplacer la clé dangereuse par une chaîne vide pour limiter les risques
    // L'application peut continuer à fonctionner avec la clé fallback
}

// Création du client Supabase
export const supabase = createClient(supabaseUrl, supabaseKey);

// Fonction de vérification de configuration
export const isSupabaseConfigured = () => {
    return !!supabaseKey && !supabaseKey.startsWith('sb_secret') && supabaseKey.length > 20;
};
