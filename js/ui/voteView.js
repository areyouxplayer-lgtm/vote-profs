import { $, escapeHtml } from "../utils/dom.js";
import { FILIERES } from "../config.js";
import { alertBlock } from "../utils/logger.js";

let onSelectProfCallback = null;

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
    alertBlock("voteView.js (renderProfsList)", error);
  }
}

// Prépare l'écran message (état normal / déverrouillé)
export function renderMessageStep(filiereId, profNom, draftText = "") {
  try {
    applyFiliereColor(filiereId);

    // S'assurer que tout est visible et actif
    const nomEl = $("#nom-prof-selectionne");
    const textarea = $("#textarea-message");
    const btnRetour = $("#btn-retour-message");
    const btnBrouillon = $("#btn-brouillon");
    const btnEnvoyer = $("#btn-envoyer");
    const verrouBox = $("#zone-vote-verrouille");

    if (verrouBox) verrouBox.classList.add("cache");
    if (nomEl) nomEl.textContent = profNom || "Professeur sélectionné";
    if (textarea) {
      textarea.value = draftText || "";
      textarea.disabled = false;
      textarea.readOnly = false;
      textarea.style.display = "";
    }
    if (btnRetour) btnRetour.style.display = "";
    if (btnBrouillon) {
      btnBrouillon.disabled = false;
      btnBrouillon.style.display = "";
    }
    if (btnEnvoyer) {
      btnEnvoyer.disabled = false;
      btnEnvoyer.style.display = "";
    }

    // Au cas où des éléments créés dynamiquement seraient présents
    const dynLock = $("#dyn-locked-box");
    if (dynLock) dynLock.remove();
  } catch (error) {
    alertBlock("voteView.js (renderMessageStep)", error);
  }
}

// Verrouille l'écran de manière fiable (même si les wrappers HTML ont été modifiés)
export function showLockedState(filiereId, profNom, message = "") {
  try {
    applyFiliereColor(filiereId);

    // 1. Bloquer et masquer la zone d'édition quoi qu'il arrive
    const textarea = $("#textarea-message");
    const btnRetour = $("#btn-retour-message");
    const btnBrouillon = $("#btn-brouillon");
    const btnEnvoyer = $("#btn-envoyer");
    const nomEl = $("#nom-prof-selectionne");
    const zoneVote = $("#zone-vote-active");

    if (zoneVote) zoneVote.classList.add("cache");

    if (textarea) {
      textarea.disabled = true;
      textarea.readOnly = true;
      textarea.style.pointerEvents = "none";
      textarea.style.display = "none";
    }
    if (btnRetour) {
      btnRetour.disabled = true;
      btnRetour.style.display = "none";
    }
    if (btnBrouillon) {
      btnBrouillon.disabled = true;
      btnBrouillon.style.display = "none";
    }
    if (btnEnvoyer) {
      btnEnvoyer.disabled = true;
      btnEnvoyer.style.display = "none";
    }
    if (nomEl) nomEl.textContent = profNom || "Professeur";

    // 2. Afficher le bloc verrouillé (existant ou créé dynamiquement)
    const zoneVerrou = $("#zone-vote-verrouille");
    if (zoneVerrou) {
      zoneVerrou.classList.remove("cache");
      const elProf = $("#verrou-prof");
      const elMsg = $("#verrou-message");
      if (elProf) elProf.textContent = profNom || "Professeur";
      if (elMsg) elMsg.textContent = message || "(Aucun message)";
    } else {
      // Fallback : créer le bloc directement dans #ecran-message
      const ecran = $("#ecran-message");
      if (ecran && !$("#dyn-locked-box")) {
        const box = document.createElement("div");
        box.id = "dyn-locked-box";
        box.className = "zone-verrouille";
        box.innerHTML = `
          <div class="lock-icon">🔒</div>
          <h3 class="titre-verrouille">Vote envoyé et verrouillé</h3>
          <div class="verrou-bloc">
            <p class="verrou-label">Professeur choisi :</p>
            <p class="verrou-prof">${escapeHtml(profNom || "Professeur")}</p>
            <p class="verrou-label">Votre message :</p>
            <div class="verrou-message">${escapeHtml(message || "(Aucun message)")}</div>
          </div>
          <p class="verrou-note">Ce message n'est plus modifiable.</p>
        `;
        ecran.appendChild(box);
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