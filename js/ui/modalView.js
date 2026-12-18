import { $ } from "../utils/dom.js";
import { alertBlock } from "../utils/logger.js";

let onConfirmCallback = null;

export function initModalView() {
  try {
    const btnAnnuler = $("#btn-modal-annuler");
    const btnConfirmer = $("#btn-modal-confirmer");
    const modal = $("#modal-confirm");

    if (!modal || !btnAnnuler || !btnConfirmer) {
      throw new Error("Éléments de la modale introuvables (#modal-confirm)");
    }

    btnAnnuler.addEventListener("click", closeConfirmModal);

    btnConfirmer.addEventListener("click", () => {
      closeConfirmModal();
      if (typeof onConfirmCallback === "function") {
        onConfirmCallback();
      }
    });
  } catch (error) {
    alertBlock("modalView.js (initModalView)", error, "Vérifie la structure de #modal-confirm dans index.html.");
  }
}

export function openConfirmModal({ message, onConfirm }) {
  try {
    const modal = $("#modal-confirm");
    const texte = $("#modal-texte");
    if (!modal || !texte) throw new Error("Modale introuvable");

    texte.textContent = message || "Confirmer l'envoi définitif de votre vote ?";
    onConfirmCallback = onConfirm;
    modal.classList.remove("cache");
  } catch (error) {
    alertBlock("modalView.js (openConfirmModal)", error);
  }
}

export function closeConfirmModal() {
  const modal = $("#modal-confirm");
  if (modal) modal.classList.add("cache");
}