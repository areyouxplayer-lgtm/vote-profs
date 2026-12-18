import { $, escapeHtml } from "../utils/dom.js";
import { FILIERES } from "../config.js";
import { alertBlock } from "../utils/logger.js";

let onSelectProfCallback = null;

// Applique la couleur de la filière sur les badges et le bouton Suivant
function applyFiliereColor(filiereId) {
  const filiere = FILIERES.find(f => f.id === filiereId);
  const color = filiere?.color || "#3b3bf6";

  const badgeProfs = $("#badge-filiere-profs");
  const btnSuivant = $("#btn-suivant-profs");
  const badgeMsg = $("#badge-filiere-message");

  if (badgeProfs) {
    badgeProfs.textContent = filiere?.label || filiereId;
    badgeProfs.style.backgroundColor = color;
  }
  if (btnSuivant) {
    btnSuivant.style.backgroundColor = color;
  }
  if (badgeMsg) {
    badgeMsg.textContent = filiere?.label || filiereId;
    badgeMsg.style.backgroundColor = color;
  }
}

// Affiche la liste des profs (étape 2)
export function renderProfsList(profs, filiereId, onSelectProf) {
  try {
    applyFiliereColor(filiereId);
    onSelectProfCallback = onSelectProf;

    const container = $("#liste-profs");
    const btnSuivant = $("#btn-suivant-profs");
    if (!container || !btnSuivant) {
      throw new Error("Conteneur #liste-profs ou #btn-suivant-profs introuvable");
    }

    container.innerHTML = "";
    btnSuivant.disabled = true;

    profs.forEach((prof) => {
      const label = document.createElement("label");
      label.className = "prof-item";

      const input = document.createElement("input");
      input.type = "radio";
      input.name = "prof-choisi";
      input.value = prof.id;

      const dot = document.createElement("span");
      dot.className = "prof-dot";
      dot.style.backgroundColor = FILIERES.find(f => f.id === filiereId)?.color || "#3b3bf6";

      const text = document.createElement("span");
      text.className = "prof-nom";
      text.textContent = prof.nom;

      input.addEventListener("change", () => {
        btnSuivant.disabled = false;
        if (onSelectProfCallback) onSelectProfCallback(prof);
      });

      label.appendChild(input);
      label.appendChild(dot);
      label.appendChild(text);
      container.appendChild(label);
    });
  } catch (error) {
    alertBlock("voteView.js (renderProfsList)", error, "Vérifie #liste-profs et #btn-suivant-profs dans index.html.");
  }
}

// Prépare l'écran message (étape 3)
export function renderMessageStep(filiereId, profNom, draftText = "") {
  try {
    applyFiliereColor(filiereId);
    const nomEl = $("#nom-prof-selectionne");
    const textarea = $("#textarea-message");
    const zoneVote = $("#zone-vote-active");
    const zoneVerrou = $("#zone-vote-verrouille");

    if (!nomEl || !textarea) {
      throw new Error("Éléments de l'écran message introuvables");
    }

    if (zoneVote) zoneVote.classList.remove("cache");
    if (zoneVerrou) zoneVerrou.classList.add("cache");

    nomEl.textContent = profNom || "Professeur sélectionné";
    textarea.value = draftText || "";
    textarea.disabled = false;
  } catch (error) {
    alertBlock("voteView.js (renderMessageStep)", error);
  }
}

// Affiche l'état verrouillé si l'utilisateur a déjà envoyé son vote
export function showLockedState(filiereId, profNom) {
  try {
    applyFiliereColor(filiereId);
    const zoneVote = $("#zone-vote-active");
    const zoneVerrou = $("#zone-vote-verrouille");
    const texteVerrou = $("#texte-verrouille");

    if (zoneVote) zoneVote.classList.add("cache");
    if (zoneVerrou) {
      zoneVerrou.classList.remove("cache");
      if (texteVerrou) {
        texteVerrou.innerHTML = `Votre vote pour <strong>${escapeHtml(profNom || "votre professeur")}</strong> a déjà été envoyé et est définitivement verrouillé.`;
      }
    }
  } catch (error) {
    alertBlock("voteView.js (showLockedState)", error);
  }
}

export function getMessageValue() {
  const textarea = $("#textarea-message");
  return textarea ? textarea.value.trim() : "";
}

export function setSendButtonsDisabled(disabled) {
  const btnBrouillon = $("#btn-brouillon");
  const btnEnvoyer = $("#btn-envoyer");
  if (btnBrouillon) btnBrouillon.disabled = disabled;
  if (btnEnvoyer) btnEnvoyer.disabled = disabled;
}