// Usage terminal : node scripts/ajouter_prof.js "Nom du prof" "informatique"
const SUPABASE_URL = "https://izpgwvjjbgbivtwoztwi.supabase.co";
// Mets ta clé secret/secret key UNIQUEMENT ici en local, ne la publie jamais sur GitHub
const SUPABASE_SECRET_KEY = "COLLE_TA_CLE_SECRET_ICI";

const [nom, filiere] = process.argv.slice(2);
if (!nom || !filiere) {
  console.log('Usage : node scripts/ajouter_prof.js "Nom" "informatique|tourisme|droit|gestion"');
  process.exit(1);
}

fetch(`${SUPABASE_URL}/rest/v1/profs`, {
  method: "POST",
  headers: {
    "apikey": SUPABASE_SECRET_KEY,
    "Authorization": `Bearer ${SUPABASE_SECRET_KEY}`,
    "Content-Type": "application/json"
  },
  body: JSON.stringify({ nom, filiere })
})
  .then(r => r.text().then(t => ({ ok: r.ok, status: r.status, t })))
  .then(res => console.log(res))
  .catch(console.error);