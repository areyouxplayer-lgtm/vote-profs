import { state, setState } from "./state.js";
import { showScreen, $ } from "./utils/dom.js";
import { getFingerprint } from "./utils/fingerprint.js";
import { getServerTime } from "./utils/time.js";
import { alertStep, alertBlock, logInfo } from "./utils/logger.js";
import { ensureAnonymousUser, getExistingVote } from "./services/authService.js";
import { fetchProfsByFiliere, saveDraft, loadDraft, submitVote } from "./services/voteService.js";
import { generateVoteImageBlob, uploadVoteImage } from "./services/imageService.js";
import { initHomeView } from "./ui/homeView.js";
import { initModalView, openConfirmModal } from "./ui/modalView.js";
import { renderProfsList, renderMessageStep, showLockedState, getMessageValue, setSendButtonsDisabled } from "./ui/voteView.js";

async function boot() {
  try {
    alertStep("main.js", "Démarrage du site...");

    initModalView();

    // 1. Session anonyme
    const user = await ensureAnonymousUser();
    setState("user", user);

    // 2. Empreinte navigateur
    const fp = await getFingerprint();
    setState("fingerprint", fp);

    // 3. Heure serveur (pour plus tard / vérification)
    const serverTime = await getServerTime();
    setState("serverTime", serverTime);

    // 4. Vérifier si déjà voté
       const existing = await getExistingVote(user.id);
    if (existing.deja_vote) {
      const v = existing.vote || {};
      showScreen("ecran-message");
      showLockedState(v.filiere || "informatique", v.profNom || "Professeur", v.message || "");
      logInfo("main.js", "Vote déjà envoyé : écran verrouillé.");
      return;
    }

    // 5. Écran d'accueil
    showScreen("ecran-accueil");
    initHomeView(handleFiliereClick);

    alertStep("main.js", "Site prêt : choisissez une filière.");
  } catch (error) {
    alertBlock("main.js (boot)", error, "Vérifie la console (F12) et les étapes précédentes.");
  }
}

async function handleFiliereClick(filiereId) {
  try {
    setState("filiere", filiereId);
    const profs = await fetchProfsByFiliere(filiereId);
    setState("profs", profs);

    renderProfsList(profs, filiereId, (prof) => {
      setState("profSelectionne", prof);
    });

    showScreen("ecran-profs");
    // Bouton Retour (étape 2 -> 1)
    const btnRetourProfs = $("#btn-retour-profs");
    if (btnRetourProfs) {
      btnRetourProfs.onclick = () => {
        setState("profSelectionne", null);
        showScreen("ecran-accueil");
      };
    }
    // Bouton Suivant (étape 2 -> 3)
    const btnSuivant = $("#btn-suivant-profs");
    btnSuivant.onclick = () => {
      if (!state.profSelectionne) return;
      const draft = loadDraft();
      const draftText = (draft && draft.profId === state.profSelectionne.id) ? draft.message : "";
      renderMessageStep(filiereId, state.profSelectionne.nom, draftText);
      showScreen("ecran-message");
      bindMessageButtons();
    };
  } catch (error) {
    alertBlock("main.js (handleFiliereClick)", error, `Impossible de charger les profs pour "${filiereId}".`);
  }
}
  const btnRetourMsg = $("#btn-retour-message");
  if (btnRetourMsg) {
    btnRetourMsg.onclick = () => {
      const message = getMessageValue();
      if (message) {
        saveDraft({
          filiere: state.filiere,
          profId: state.profSelectionne?.id,
          message
        });
      }
      showScreen("ecran-profs");
    };
  }
function bindMessageButtons() {
  const btnBrouillon = $("#btn-brouillon");
  const btnEnvoyer = $("#btn-envoyer");

  if (!btnBrouillon || !btnEnvoyer) {
    alertBlock("main.js (bindMessageButtons)", new Error("Boutons Brouillon/Envoyer introuvables"));
    return;
  }

  btnBrouillon.onclick = () => {
    saveDraft({
      filiere: state.filiere,
      profId: state.profSelectionne?.id,
      message: getMessageValue()
    });
  };

  btnEnvoyer.onclick = () => {
    const message = getMessageValue();
    if (!message) {
      alert("Merci d'écrire un petit message avant d'envoyer.");
      return;
    }

    openConfirmModal({
      message: `Confirmer l'envoi définitif de votre vote pour ${state.profSelectionne.nom} ?\nUne fois envoyé, il sera impossible de le modifier.`,
      onConfirm: handleFinalSubmit
    });
  };
}

async function handleFinalSubmit() {
  try {
    setSendButtonsDisabled(true);
    alertStep("main.js", "Envoi du vote en cours...");

    const prof = state.profSelectionne;
    const message = getMessageValue();
    const now = await getServerTime();

    // 1. Générer l'image horodatée
    const blob = await generateVoteImageBlob({
      date: now,
      filiere: state.filiere,
      profNom: prof.nom,
      message
    });

    // 2. Upload image dans Storage
    const imageUrl = await uploadVoteImage(blob, now, state.filiere, prof.nom);

        // 3. Enregistrer le vote en base
    await submitVote({
      userId: state.user.id,
      fingerprint: state.fingerprint,
      filiere: state.filiere,
      profId: prof.id,
      profNom: prof.nom,
      message,
      imageUrl
    });

    // 4. Verrouiller l'écran avec le message affiché (non cliquable)
    showLockedState(state.filiere, prof.nom, message);
  } catch (error) {
    setSendButtonsDisabled(false);
    alertBlock(
      "main.js (handleFinalSubmit)",
      error,
      "Le vote n'a pas été enregistré. Vérifie Storage, RLS et la table votes."
    );
  }
}

document.addEventListener("DOMContentLoaded", boot);