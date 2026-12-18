import { STORAGE_KEYS } from "../config.js";
import { logInfo, alertBlock } from "./logger.js";

// Génère une empreinte stable (caractéristiques navigateur + ID local)
export async function getFingerprint() {
  try {
    const savedId = localStorage.getItem("vote_profs_device_id");
    let deviceId = savedId;
    if (!deviceId) {
      deviceId = crypto.randomUUID ? crypto.randomUUID() : `dev-${Date.now()}-${Math.random()}`;
      localStorage.setItem("vote_profs_device_id", deviceId);
    }

    const raw = [
      navigator.userAgent,
      navigator.language,
      screen.width + "x" + screen.height,
      screen.colorDepth,
      new Date().getTimezoneOffset(),
      Intl.DateTimeFormat().resolvedOptions().timeZone,
      deviceId
    ].join("|");

    // Hash simple et déterministe (SHA-256 si dispo)
    let hashHex = "";
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
      hashHex = Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
    } else {
      // Fallback simple si crypto.subtle indisponible (ex: http non sécurisé)
      let h = 0;
      for (let i = 0; i < raw.length; i++) {
        h = (h << 5) - h + raw.charCodeAt(i);
        h |= 0;
      }
      hashHex = "fallback-" + Math.abs(h).toString(16);
    }

    logInfo("fingerprint.js", `Empreinte générée : ${hashHex.slice(0, 16)}...`);
    return hashHex;
  } catch (error) {
    alertBlock("fingerprint.js", error, "Impossible de générer l'empreinte du navigateur.");
    throw error;
  }
}