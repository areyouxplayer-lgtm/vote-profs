import { supabase } from "../supabaseClient.js";
import { STORAGE_KEYS } from "../config.js";
import { alertStep, alertBlock } from "../utils/logger.js";

// Charge les professeurs d'une filière depuis Supabase
export async function fetchProfsByFiliere(filiere) {
  try {
    const { data, error } = await supabase
      .from("profs")
      .select("id, nom, filiere")
      .eq("filiere", filiere)
      .eq("actif", true)
      .order("nom", { ascending: true });

    if (error) throw error;
    if (!data || data.length === 0) {
      throw new Error(`Aucun professeur trouvé pour la filière "${filiere}".`);
    }
    return data;
  } catch (error) {
    alertBlock(
      "voteService.js (fetchProfsByFiliere)",
      error,
      "Vérifie que les profs sont bien insérés dans la table profs et que la policy SELECT est active."
    );
    throw error;
  }
}

// Sauvegarde le brouillon dans le navigateur
export function saveDraft(draft) {
  try {
    localStorage.setItem(STORAGE_KEYS.BROUILLON, JSON.stringify(draft));
    alertStep("voteService.js", "Brouillon sauvegardé localement.");
  } catch (error) {
    alertBlock("voteService.js (saveDraft)", error);
  }
}

export function loadDraft() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BROUILLON);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    alertBlock("voteService.js (loadDraft)", error);
    return null;
  }
}

export function clearDraft() {
  localStorage.removeItem(STORAGE_KEYS.BROUILLON);
}

// Envoie définitivement le vote dans Supabase
export async function submitVote({ userId, fingerprint, filiere, profId, profNom, message, imageUrl }) {
  try {
    const { data, error } = await supabase
      .from("votes")
      .insert({
        user_id: userId,
        fingerprint: fingerprint,
        filiere: filiere,
        prof_id: profId,
        message: message,
        image_url: imageUrl
      })
      .select()
      .single();

    if (error) throw error;

    // On garde tout en local pour réafficher le bon prof + message au rechargement
    localStorage.setItem(
      STORAGE_KEYS.VOTE_ENVOYE,
      JSON.stringify({
        filiere,
        profId,
        profNom,
        message,
        imageUrl,
        createdAt: data?.created_at || new Date().toISOString()
      })
    );

    clearDraft();
    alertStep("voteService.js", "Vote envoyé et verrouillé avec succès !");
    return data;
  } catch (error) {
    alertBlock(
      "voteService.js (submitVote)",
      error,
      "Si erreur 'duplicate key', l'appareil a déjà voté. Sinon vérifie la policy INSERT (auth.uid() = user_id)."
    );
    throw error;
  }
}