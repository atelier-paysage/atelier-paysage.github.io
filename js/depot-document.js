// Idée 179 (09/12/2026) : au secrétariat, l'élève DÉPOSE un document que le professeur lui demande (photo ou PDF).
// Le fichier part dans Firebase, découpé en morceaux (classes/<classe>/depots/<numéro>/morceaux/<n>) : c'est gratuit,
// sans carte bancaire (le « Storage » de Google en demande une). Seul le professeur peut le lire ; l'Atelier le range
// dans la fiche de l'élève, prévient Anthony, puis l'efface de Firebase. Jamais de nom : seulement le code de l'élève.
import * as D from './donnees.js';
import { reglageEnLigne } from './en-ligne.js';

export const TAILLE_MORCEAU = 900_000;               // caractères (multiple de 4 : le base64 se recolle sans perte)
export const MAX_MORCEAUX = 8;                       // ≈ 5 Mo de fichier au plus
export const TYPES = {
  'application/pdf': '.pdf', 'image/jpeg': '.jpg', 'image/png': '.png',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'application/vnd.oasis.opendocument.text': '.odt',
};
const MAX_PHOTO = 1_400_000;                         // une photo réduite tient en 1 ou 2 morceaux
const COTE_PHOTO = 2000;                             // pixels : assez pour lire un document photographié

// Le contenu base64 d'une adresse « data: », coupé en morceaux de même taille.
export function decouper(base64, taille = TAILLE_MORCEAU) {
  const morceaux = [];
  for (let i = 0; i < base64.length; i += taille) morceaux.push(base64.slice(i, i + taille));
  return morceaux;
}

// Un nom de fichier propre (sans chemin, sans caractère bizarre), avec la bonne extension.
export function nomPropre(nom, type) {
  const ext = TYPES[type] ?? '';
  const base = String(nom ?? 'document').replace(/^.*[\\/]/, '').replace(/\.[^.]*$/, '').replace(/[^\p{L}\p{N} ._()-]/gu, '').trim().slice(0, 80) || 'document';
  return `${base}${ext}`;
}

const lireEnDataUrl = blob => new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ko(new Error('Le fichier n\'a pas pu être lu.')); r.readAsDataURL(blob); });

// Une photo → JPEG réduit et bien tourné. Un PDF ou un Word → tel quel.
export async function preparerFichier(fichier) {
  if (!fichier) throw new Error('Choisis d\'abord un fichier.');
  if (fichier.type.startsWith('image/')) {
    let image;
    try { image = await createImageBitmap(fichier, { imageOrientation: 'from-image' }); }
    catch { throw new Error('Ce format de photo n\'est pas reconnu. Prends la photo avec l\'appareil photo du téléphone, ou envoie un PDF.'); }
    const echelle = Math.min(1, COTE_PHOTO / Math.max(image.width, image.height));
    const toile = document.createElement('canvas');
    toile.width = Math.round(image.width * echelle); toile.height = Math.round(image.height * echelle);
    const ctx = toile.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, toile.width, toile.height);
    ctx.drawImage(image, 0, 0, toile.width, toile.height);
    image.close?.();
    let url = '';
    for (const q of [0.85, 0.75, 0.65, 0.5]) { url = toile.toDataURL('image/jpeg', q); if (url.length < MAX_PHOTO) break; }
    return { dataUrl: url, nom: nomPropre(fichier.name || 'photo', 'image/jpeg'), type: 'image/jpeg' };
  }
  if (!TYPES[fichier.type]) throw new Error('Envoie une photo, un PDF ou un document Word.');
  const dataUrl = await lireEnDataUrl(fichier);
  return { dataUrl, nom: nomPropre(fichier.name, fichier.type), type: fichier.type };
}

// Prévenir le professeur par mail (même petit script que les commentaires, docs/ALERTE PAR MAIL.md). Ne part que le mot
// « depot » et le NUMÉRO du dépôt (idée 302) : ni code, ni nom, ni fichier. Le script du professeur lit lui-même le fichier
// dans Firebase (lui seul en a le droit) et le joint au mail. Si ça échoue, le dépôt est quand même bien arrivé.
export const messageAlerteDepot = (classe, id) => JSON.stringify(classe && id ? { genre: 'depot', page: '#/batiment/admin', depot: `${classe}/${id}` } : { genre: 'depot', page: '#/batiment/admin' });
function prevenirParMail(reglage, classe, id) {
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(reglage.alerte ?? '')) return;
  fetch(reglage.alerte, { method: 'POST', mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: messageAlerteDepot(classe, id) }).catch(() => {});
}

const texte = v => ({ stringValue: String(v ?? '') });
const entier = v => ({ integerValue: String(Math.round(Number(v) || 0)) });

// Envoie le document. avancer(fraction) suit l'envoi (0 → 1). Les morceaux partent d'abord, la fiche du dépôt en
// dernier : l'Atelier ne prend un dépôt que lorsqu'il est complet.
export async function deposerDocument({ document, fichier, avancer = () => {} }) {
  const code = D.codeConnecte();
  if (!code || D.profRegarde()) throw new Error('Connecte-toi avec ton code pour déposer un document.');
  const r = await reglageEnLigne();
  if (!r.actif || !r.projet || !r.cle) throw new Error('Le dépôt de documents n\'est pas activé sur ce site.');
  if (!navigator.onLine) throw new Error('Pas de connexion Internet : réessaie plus tard.');
  const prepare = await preparerFichier(fichier);
  const base64 = prepare.dataUrl.slice(prepare.dataUrl.indexOf(',') + 1);
  const morceaux = decouper(base64);
  if (morceaux.length > MAX_MORCEAUX) throw new Error('Ce fichier est trop gros (5 Mo au plus). Envoie plutôt une photo de chaque page.');
  const classe = (await D.classe()).id ?? 'classe';
  const id = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const racine = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(r.projet)}/databases/(default)/documents/classes/${encodeURIComponent(classe)}/depots`;
  const poster = async (url, fields) => {
    const rep = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields }) });
    if (!rep.ok) throw new Error(rep.status === 403 || rep.status === 400 ? 'Le dépôt a été refusé. Préviens ton professeur.' : 'L\'envoi n\'a pas marché : réessaie.');
  };
  for (const [n, contenu] of morceaux.entries()) {
    await poster(`${racine}/${encodeURIComponent(id)}/morceaux?documentId=${n}&key=${encodeURIComponent(r.cle)}`, { contenu: texte(contenu) });
    avancer((n + 1) / (morceaux.length + 1));
  }
  const taille = Math.floor(base64.length * 3 / 4) - (base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0);
  await poster(`${racine}?documentId=${encodeURIComponent(id)}&key=${encodeURIComponent(r.cle)}`, {
    code: texte(code), date: texte(new Date().toISOString()), document: texte(String(document).slice(0, 120)),
    nom: texte(prepare.nom), type: texte(prepare.type), taille: entier(taille), morceaux: entier(morceaux.length) });
  avancer(1);
  prevenirParMail(r, classe, id);
  return D.noterAction({ type: 'document-depose', document: String(document).slice(0, 120), nom: prepare.nom });
}
