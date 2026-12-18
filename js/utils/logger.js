// Afficher uniquement les alertes de BLOCAGE (erreurs), pas les étapes normales
export const SHOW_BLOCK_ALERTS = true;

// Les étapes s'affichent seulement dans la console (F12), plus de pop-up à chaque clic
export function alertStep(source, message) {
  console.log(`[ÉTAPE OK - ${source}] ${message}`);
}

// Pop-up uniquement en cas de vrai blocage / erreur
export function alertBlock(source, error, conseil = "") {
  console.error(`[BLOCAGE - ${source}]`, error);
  const details = error?.message || String(error) || "Erreur inconnue";
  if (SHOW_BLOCK_ALERTS) {
    alert(`⛔ BLOCAGE dans : ${source}\n\n${conseil ? conseil + "\n\n" : ""}Détail : ${details}`);
  }
}

export function logInfo(source, message) {
  console.log(`[INFO - ${source}] ${message}`);
}