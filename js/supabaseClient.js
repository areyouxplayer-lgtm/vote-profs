import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_KEY } from "./config.js";
import { logInfo, alertBlock } from "./utils/logger.js";

let supabase;

try {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error("SUPABASE_URL ou SUPABASE_KEY manquant dans config.js");
  }
  supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
  logInfo("supabaseClient.js", "Client Supabase initialisé avec succès.");
} catch (error) {
  alertBlock("supabaseClient.js", error, "Vérifie js/config.js (URL et clé publishable).");
  throw error;
}

export { supabase };