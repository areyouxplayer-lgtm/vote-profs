import { $ } from "../utils/dom.js";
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

// État normal : autorise l'écriture
export function renderMessageStep(filiereId, profNom, draftText = "") {
  try {
    applyFiliereColor(filiereId);

    const zoneVerrou = $("#zone-vote-verrouille");
    if (zoneVerrou) zoneVerrou.classList.add("cache");

    const zoneVote = $("#zone-vote-active");
    if (zoneVote) zoneVote.classList.remove("cache");

    const nomEl = $("#nom-prof-selectionne");
    if (nomEl) nomEl.textContent = profNom || "Professeur sélectionné";

    const textarea = $("#textarea-message");
    if (textarea) {
      textarea.value = draftText || "";
      textarea.readOnly = false;
      textarea.disabled = false;
      textarea.classList.remove("textarea-locked");
      textarea.style.pointerEvents = "";
      textarea.style.userSelect = "";
      textarea.removeAttribute("tabindex");
    }

    const btnRetour = $("#btn-retour-message");
    const btnBrouillon = $("#btn-brouillon");
    const btnEnvoyer = $("#btn-envoyer");
    const actionsRow = $(".actions-row");
    const note = $("#verrou-note");

    if (btnRetour) btnRetour.classList.remove("cache");
    if (btnBrouillon) {
      btnBrouillon.disabled = false;
      btnBrouillon.classList.remove("cache");
    }
    if (btnEnvoyer) {
      btnEnvoyer.disabled = false;
      btnEnvoyer.classList.remove("cache");
    }
    if (actionsRow) actionsRow.classList.remove("cache");
    if (note) note.classList.add("cache");
  } catch (error) {
    alertBlock("voteView.js (renderMessageStep)", error);
  }
}

// État verrouillé : même cadre que la saisie, non modifiable
export function showLockedState(filiereId, profNom, message = "") {
  try {
    applyFiliereColor(filiereId);

    const zoneVerrou = $("#zone-vote-verrouille");
    if (zoneVerrou) zoneVerrou.classList.add("cache");

    const zoneVote = $("#zone-vote-active");
    if (zoneVote) zoneVote.classList.remove("cache");

    const nomEl = $("#nom-prof-selectionne");
    if (nomEl) nomEl.textContent = profNom || "Professeur";

    const textarea = $("#textarea-message");
    if (textarea) {
      textarea.value = message || "";
      textarea.readOnly = true;
      textarea.disabled = false;
      textarea.classList.add("textarea-locked");
      textarea.style.pointerEvents = "none";
      textarea.style.userSelect = "none";
      textarea.setAttribute("tabindex", "-1");
    }

    const btnRetour = $("#btn-retour-message");
    const btnBrouillon = $("#btn-brouillon");
    const btnEnvoyer = $("#btn-envoyer");
    const actionsRow = $(".actions-row");

    if (btnRetour) btnRetour.classList.add("cache");
    if (actionsRow) actionsRow.classList.add("cache");
    if (btnBrouillon) btnBrouillon.classList.add("cache");
    if (btnEnvoyer) btnEnvoyer.classList.add("cache");

    // Déclaration unique de "note" + insertion juste après le cadre textarea
    let note = $("#verrou-note");
    if (!note) {
      note = document.createElement("p");
      note.id = "verrou-note";
      note.className = "verrou-note";
      note.textContent = "🔒 Vote envoyé et verrouillé — Ce message n'est plus modifiable.";
    }

    if (textarea && textarea.parentNode) {
      textarea.insertAdjacentElement("afterend", note);
    }
    note.classList.remove("cache");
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