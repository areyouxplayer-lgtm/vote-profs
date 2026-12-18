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
export async function getExistingVote(userId) {
  try {
    // 1. Chercher dans Supabase avec le nom du prof associé
    const { data, error } = await supabase
      .from("votes")
      .select("id, prof_id, filiere, message, created_at, image_url, profs(nom)")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw error;

    if (data) {
      const voteObj = {
        filiere: data.filiere,
        profId: data.prof_id,
        profNom: data.profs?.nom || "Professeur",
        message: data.message || "",
        imageUrl: data.image_url || "",
        createdAt: data.created_at
      };
      localStorage.setItem(STORAGE_KEYS.VOTE_ENVOYE, JSON.stringify(voteObj));
      return { deja_vote: true, vote: voteObj };
    }

    // 2. Sinon vérifier le cache local (au cas où)
    const rawLocal = localStorage.getItem(STORAGE_KEYS.VOTE_ENVOYE);
    if (rawLocal) {
      let parsed = null;
      try {
        parsed = rawLocal === "1" ? null : JSON.parse(rawLocal);
      } catch {
        parsed = null;
      }
      if (parsed && parsed.profNom) {
        return { deja_vote: true, vote: parsed };
      }
    }

    return { deja_vote: false };
  } catch (error) {
    alertBlock(
      "authService.js (getExistingVote)",
      error,
      "Vérifie la table votes et la relation prof_id -> profs."
    );
    throw error;
  }
}