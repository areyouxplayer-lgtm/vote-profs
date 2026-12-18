import { logInfo } from "./utils/logger.js";

export const state = {
  filiere: null,       // ex: "informatique"
  profs: [],           // liste des profs de la filière
  profSelectionne: null, // objet { id, nom, filiere }
  user: null,          // utilisateur anonyme Supabase
  fingerprint: null,   // empreinte navigateur
  serverTime: null     // heure serveur
};

export function setState(key, value) {
  state[key] = value;
  logInfo("state.js", `state.${key} mis à jour.`);
}