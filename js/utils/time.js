import { supabase } from "../supabaseClient.js";
import { logInfo, alertBlock } from "./logger.js";

// Récupère l'heure du serveur Supabase (ou à défaut l'heure actuelle)
export async function getServerTime() {
  try {
    const { data, error } = await supabase.rpc("get_server_time");
    if (error) throw error;
    if (!data) throw new Error("Aucune date retournée par get_server_time()");
    const dt = new Date(data);
    logInfo("time.js", `Heure serveur récupérée : ${dt.toISOString()}`);
    return dt;
  } catch (error) {
    alertBlock("time.js", error, "Vérifie que la fonction SQL get_server_time existe dans Supabase. Fallback sur l'heure locale.");
    return new Date(); // secours pour ne pas bloquer
  }
}

// Formate une date en heure Madagascar (UTC+3)
export function formatMadagascar(date) {
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Indian/Antananarivo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).format(date).replace(",", "");
}

// Génère un nom de fichier sûr : 2026-12-18_14-30-05_Informatique_Mr_Toavina.png
export function buildImageFilename(date, filiere, nomProf) {
  const parts = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Indian/Antananarivo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).formatToParts(date);

  const get = (type) => parts.find(p => p.type === type)?.value || "00";
  const dateStr = `${get("year")}-${get("month")}-${get("day")}`;
  const timeStr = `${get("hour")}-${get("minute")}-${get("second")}`;

  const cleanFiliere = (filiere || "filiere").replace(/[^a-zA-Z0-9-_]/g, "_");
  const cleanProf = (nomProf || "prof").trim().replace(/\s+/g, "_").replace(/[^a-zA-Z0-9-_]/g, "");

  return `${dateStr}_${timeStr}_${cleanFiliere}_${cleanProf}.png`;
}