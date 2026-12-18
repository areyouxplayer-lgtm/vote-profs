import { supabase } from "../supabaseClient.js";
import { STORAGE_KEYS } from "../config.js";
import { alertStep, alertBlock, logInfo } from "../utils/logger.js";

// Crée ou récupère une session anonyme Supabase
export async function ensureAnonymousUser() {
  try {
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) throw sessionError;

    if (sessionData?.session?.user) {
      logInfo("authService.js", `Session existante : ${sessionData.session.user.id}`);
      return sessionData.session.user;
    }

    const { data, error } = await supabase.auth.signInAnonymously();
    if (error) throw error;
    if (!data?.user) throw new Error("Aucun utilisateur anonyme retourné par Supabase");

    alertStep("authService.js", "Session anonyme créée.");
    return data.user;
  } catch (error) {
    alertBlock(
      "authService.js (ensureAnonymousUser)",
      error,
      "Vérifie que 'Anonymous Sign-Ins' est activé dans Supabase → Authentication."
    );
    throw error;
  }
}

// Vérifie si cet utilisateur (ou cet appareil) a déjà envoyé son vote
export async function getExistingVote(userId, fingerprint) {
  try {
    if (localStorage.getItem(STORAGE_KEYS.VOTE_ENVOYE)) {
      return { deja_vote: true, source: "local" };
    }

    const { data, error } = await supabase
      .from("votes")
      .select("id, prof_id, filiere, message, created_at, image_url")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw error;

    if (data) {
      localStorage.setItem(STORAGE_KEYS.VOTE_ENVOYE, "1");
      return { deja_vote: true, vote: data, source: "serveur" };
    }

    return { deja_vote: false };
  } catch (error) {
    alertBlock(
      "authService.js (getExistingVote)",
      error,
      "Vérifie la table votes et les policies RLS (SELECT autorisé pour auth.uid() = user_id)."
    );
    throw error;
  }
}