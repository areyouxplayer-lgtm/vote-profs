import { $$ } from "../utils/dom.js";
import { alertBlock, logInfo } from "../utils/logger.js";

// Initialise les clics sur les 4 cartes de filières
export function initHomeView(onFiliereSelected) {
  try {
    const cards = $$(".card-filiere");
    if (!cards.length) {
      throw new Error("Aucune carte .card-filiere trouvée dans index.html");
    }

    cards.forEach((card) => {
      card.addEventListener("click", () => {
        const filiere = card.dataset.filiere;
        logInfo("homeView.js", `Filière cliquée : ${filiere}`);
        onFiliereSelected(filiere);
      });
    });
  } catch (error) {
    alertBlock("homeView.js (initHomeView)", error, "Vérifie les boutons .card-filiere dans index.html.");
  }
}