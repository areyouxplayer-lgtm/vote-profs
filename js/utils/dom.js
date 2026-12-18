import { alertBlock } from "./logger.js";

export const $ = (selector) => document.querySelector(selector);
export const $$ = (selector) => Array.from(document.querySelectorAll(selector));

// Affiche un écran et masque les autres (ids : ecran-accueil, ecran-profs, ecran-message)
export function showScreen(screenId) {
  try {
    const screens = $$(".ecran");
    if (!screens.length) {
      throw new Error("Aucun élément .ecran trouvé dans index.html");
    }
    screens.forEach(s => s.classList.add("cache"));
    const target = document.getElementById(screenId);
    if (!target) {
      throw new Error(`Écran introuvable : #${screenId}`);
    }
    target.classList.remove("cache");
  } catch (error) {
    alertBlock("dom.js (showScreen)", error, "Vérifie les id des sections dans index.html.");
  }
}

export function escapeHtml(str) {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}