import { supabase } from "../supabaseClient.js";
import { BUCKET_NAME, FILIERES } from "../config.js";
import { formatMadagascar, buildImageFilename } from "../utils/time.js";
import { alertStep, alertBlock } from "../utils/logger.js";

// Dessine l'image du vote sur un canvas et renvoie un Blob PNG
export function generateVoteImageBlob({ date, filiere, profNom, message }) {
  return new Promise((resolve, reject) => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 800;
      canvas.height = 1000;
      const ctx = canvas.getContext("2d");

      // Fond sombre
      ctx.fillStyle = "#222222";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const filiereObj = FILIERES.find(f => f.id === filiere);
      const accent = filiereObj?.color || "#3b3bf6";

      // Bandeau filière
      ctx.fillStyle = accent;
      ctx.fillRect(60, 70, 680, 90);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 42px Poppins, Arial";
      ctx.textAlign = "center";
      ctx.fillText(filiereObj?.label || filiere, 400, 130);

      // Titre
      ctx.fillStyle = "#ffffff";
      ctx.font = "28px Poppins, Arial";
      ctx.fillText("Vote pour le meilleur professeur", 400, 220);

      // Nom du prof
      ctx.fillStyle = "#ffd54f";
      ctx.font = "bold 54px Poppins, Arial";
      ctx.fillText(profNom, 400, 320);

      // Message (découpé en lignes)
      ctx.fillStyle = "#e0e0e0";
      ctx.font = "26px Poppins, Arial";
      ctx.textAlign = "left";
      const maxWidth = 680;
      const words = (message || "").split(/\s+/);
      let line = "";
      let y = 400;
      for (const word of words) {
        const testLine = line + word + " ";
        if (ctx.measureText(testLine).width > maxWidth && line !== "") {
          ctx.fillText(line.trim(), 60, y);
          line = word + " ";
          y += 38;
          if (y > 760) break;
        } else {
          line = testLine;
        }
      }
      if (line.trim() && y <= 760) ctx.fillText(line.trim(), 60, y);

      // Horodatage serveur en bas
      const dateStr = formatMadagascar(date);
      ctx.textAlign = "center";
      ctx.fillStyle = "#aaaaaa";
      ctx.font = "24px monospace";
      ctx.fillText(`Horodatage serveur : ${dateStr}`, 400, 850);
      ctx.fillStyle = "#4caf50";
      ctx.font = "bold 28px Poppins, Arial";
      ctx.fillText("Vote envoyé et verrouillé", 400, 920);

      canvas.toBlob((blob) => {
        if (!blob) return reject(new Error("Échec de création du Blob PNG"));
        resolve(blob);
      }, "image/png");
    } catch (error) {
      reject(error);
    }
  });
}

// Envoie l'image dans Supabase Storage et retourne son URL publique
export async function uploadVoteImage(blob, date, filiere, profNom) {
  try {
    const filename = buildImageFilename(date, filiere, profNom);
    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filename, blob, { contentType: "image/png", upsert: false });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(filename);
    if (!data?.publicUrl) throw new Error("URL publique introuvable après upload");

    alertStep("imageService.js", `Image envoyée : ${filename}`);
    return data.publicUrl;
  } catch (error) {
    alertBlock(
      "imageService.js (uploadVoteImage)",
      error,
      "Vérifie le bucket 'votes-images' et les policies Storage INSERT/SELECT."
    );
    throw error;
  }
}