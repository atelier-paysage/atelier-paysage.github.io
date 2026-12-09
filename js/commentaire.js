// Le bouton « 💬 Commentaire » (demande d'Anthony, 26/11/2026) : un élève signale un bug ou propose une idée, par écrit
// ou à l'oral (si le micro marche). Une image de ce qu'il voit est prise toute seule (html2canvas, copiée dans
// js/vendor/) au moment où il ouvre la fenêtre. Le tout part dans Firestore (classes/<classe>/commentaires/<numéro>) ;
// seul le professeur peut le lire, et l'Atelier le récupère. Jamais de nom : seulement le code de l'élève.
import { h } from './dom.js';
import * as D from './donnees.js';
import { reglageEnLigne } from './en-ligne.js';

const MAX_IMAGE = 600_000, MAX_SON = 350_000, MAX_SECONDES = 90;

function chargerHtml2canvas() {
  if (window.html2canvas) return Promise.resolve(window.html2canvas);
  return new Promise((ok, ko) => {
    const s = document.createElement('script');
    s.src = new URL('./vendor/html2canvas.min.js', import.meta.url).href;
    s.onload = () => ok(window.html2canvas); s.onerror = ko;
    document.head.append(s);
  });
}

// L'image de l'écran (ce que l'élève voit), en JPEG, assez petite pour partir avec le commentaire.
async function prendreImage() {
  try {
    const html2canvas = await chargerHtml2canvas();
    const echelle = Math.min(1, 1100 / innerWidth);
    const toile = await html2canvas(document.body, { scale: echelle, logging: false, backgroundColor: '#ffffff', useCORS: true,
      x: scrollX, y: scrollY, width: innerWidth, height: innerHeight, windowWidth: innerWidth, windowHeight: innerHeight });
    for (const q of [0.7, 0.55, 0.4, 0.3]) { const url = toile.toDataURL('image/jpeg', q); if (url.length < MAX_IMAGE) return url; }
  } catch { /* pas d'image : le commentaire part quand même */ }
  return '';
}

const enBase64 = blob => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); });

function versFirestore(v) {
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (typeof v === 'boolean') return { booleanValue: v };
  return { stringValue: String(v ?? '') };
}

// Prévenir le professeur par mail (08/12/2026, docs/ALERTE PAR MAIL.md). Seulement si contenu/en-ligne.json a une adresse
// « alerte ». Ne part QUE le genre (bug ou idée) et la page du cours : ni code, ni texte, ni image, ni son. L'adresse
// mail du professeur n'est pas dans le site. Si ça échoue, le commentaire est quand même bien envoyé.
export function messageAlerte(genre, adressePage) {
  const page = /^#\/(cours|batiment)\/[\w-]{1,60}/.exec(String(adressePage ?? ''))?.[0] ?? '';
  return JSON.stringify({ genre: genre === 'idee' ? 'idee' : 'bug', page });
}
function prevenirParMail(reglage, genre, adressePage) {
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(reglage.alerte ?? '')) return;
  fetch(reglage.alerte, { method: 'POST', mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: messageAlerte(genre, adressePage) }).catch(() => {});
}

export async function ouvrirCommentaire() {
  if (document.querySelector('dialog.dialogue-commentaire')) return;
  const image = await prendreImage();                       // AVANT d'ouvrir la fenêtre : on voit la page, pas la fenêtre
  let genre = 'bug', son = null, enregistreur = null, debut = 0, minuteur = null;

  const etat = h('p', { class: 'etat-commentaire', role: 'status' });
  const texte = h('textarea', { rows: 4, maxlength: 2000, placeholder: 'Explique ce que tu as vu, ou ton idée…', 'aria-label': 'Ton commentaire' });
  const choix = (cle, libelle) => h('button', { type: 'button', class: ['choix-commentaire', genre === cle && 'actif'], 'aria-pressed': genre === cle ? 'true' : 'false',
    onclick: e => { genre = cle; e.currentTarget.parentNode.querySelectorAll('button').forEach(b => { const oui = b === e.currentTarget; b.classList.toggle('actif', oui); b.setAttribute('aria-pressed', oui ? 'true' : 'false'); }); } }, libelle);
  const lecteur = h('audio', { controls: true, hidden: true });
  const effacer = h('button', { type: 'button', class: 'bouton secondaire petit', hidden: true, onclick: () => { son = null; lecteur.hidden = true; effacer.hidden = true; lecteur.removeAttribute('src'); } }, '🗑 Effacer le message');
  const micro = h('button', { type: 'button', class: 'bouton secondaire' }, '🎤 Parler');
  const arreter = () => { enregistreur?.state === 'recording' && enregistreur.stop(); };
  micro.addEventListener('click', async () => {
    if (enregistreur?.state === 'recording') return arreter();
    try {
      const flux = await navigator.mediaDevices.getUserMedia({ audio: true });
      const type = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4'].find(t => window.MediaRecorder?.isTypeSupported?.(t)) ?? '';
      enregistreur = new MediaRecorder(flux, { ...(type ? { mimeType: type } : {}), audioBitsPerSecond: 24000 });
      const morceaux = [];
      enregistreur.ondataavailable = e => morceaux.push(e.data);
      enregistreur.onstop = async () => {
        clearInterval(minuteur); flux.getTracks().forEach(t => t.stop());
        const blob = new Blob(morceaux, { type: enregistreur.mimeType || 'audio/webm' });
        son = { url: await enBase64(blob), duree: Math.round((Date.now() - debut) / 1000) };
        if (son.url.length > MAX_SON) { son = null; etat.textContent = 'Message trop long : recommence en parlant moins longtemps.'; }
        else { lecteur.src = son.url; lecteur.hidden = false; effacer.hidden = false; etat.textContent = ''; }
        micro.textContent = '🎤 Parler';
      };
      enregistreur.start(); debut = Date.now();
      minuteur = setInterval(() => { const s = Math.round((Date.now() - debut) / 1000); micro.textContent = `⏹ Arrêter (${s} s)`; if (s >= MAX_SECONDES) arreter(); }, 250);
      micro.textContent = '⏹ Arrêter (0 s)'; etat.textContent = 'Je t\'écoute… Clique sur « Arrêter » quand tu as fini.';
    } catch { micro.disabled = true; etat.textContent = 'Le micro ne marche pas sur cet ordinateur : écris ton commentaire.'; }
  });
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { micro.disabled = true; micro.title = 'Pas de micro sur cet appareil'; }

  const avecImage = h('input', { type: 'checkbox', checked: !!image });
  const envoyer = h('button', { type: 'button', class: 'bouton principal' }, '📨 Envoyer');
  const fenetre = h('dialog', { class: 'dialogue-commentaire', 'aria-label': 'Envoyer un commentaire' },
    h('h2', {}, '💬 Ton commentaire'),
    h('p', { class: 'doux petit' }, 'Ton professeur le lira. Un bug, une idée pour améliorer le site : tout est utile !'),
    h('div', { class: 'choix-genre' }, choix('bug', '🐞 Quelque chose ne marche pas'), choix('idee', '💡 J\'ai une idée')),
    texte,
    h('div', { class: 'ligne-micro' }, micro, effacer), lecteur,
    image ? h('label', { class: 'image-commentaire' }, avecImage, ' Envoyer aussi cette image de mon écran', h('img', { src: image, alt: 'Image de ton écran' })) : null,
    etat,
    h('div', { class: 'boutons-commentaire' }, h('button', { type: 'button', class: 'bouton secondaire', onclick: () => { arreter(); fenetre.close(); } }, 'Annuler'), envoyer));
  fenetre.addEventListener('close', () => { arreter(); fenetre.remove(); });

  envoyer.addEventListener('click', async () => {
    if (enregistreur?.state === 'recording') { etat.textContent = 'Arrête d\'abord l\'enregistrement.'; return; }
    if (!texte.value.trim() && !son) { etat.textContent = 'Écris quelque chose ou enregistre un message.'; return; }
    envoyer.disabled = true; etat.textContent = 'Envoi…';
    try {
      const r = await reglageEnLigne();
      if (!r.actif || !r.projet || !r.cle) throw new Error('L\'envoi n\'est pas activé sur ce site.');
      if (!navigator.onLine) throw new Error('Pas de connexion Internet : réessaie plus tard.');
      const classe = (await D.classe()).id ?? 'classe';
      const doc = { code: D.codeConnecte() ?? 'VISITE', date: new Date().toISOString(), genre, texte: texte.value.trim(), page: location.hash || '#/',
        image: avecImage.checked ? image : '', son: son?.url ?? '', duree: son?.duree ?? 0, ecran: `${innerWidth}x${innerHeight}`, navigateur: navigator.userAgent.slice(0, 160) };
      const id = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(r.projet)}/databases/(default)/documents/classes/${encodeURIComponent(classe)}/commentaires?documentId=${encodeURIComponent(id)}&key=${encodeURIComponent(r.cle)}`;
      const rep = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: Object.fromEntries(Object.entries(doc).map(([k, v]) => [k, versFirestore(v)])) }) });
      if (!rep.ok) throw new Error(rep.status === 403 || rep.status === 400 ? 'Le commentaire a été refusé (trop gros ?). Essaie sans l\'image.' : 'L\'envoi n\'a pas marché : réessaie.');
      prevenirParMail(r, doc.genre, doc.page);
      etat.textContent = 'Merci ! Ton commentaire est envoyé à ton professeur. ✅';
      setTimeout(() => fenetre.open && fenetre.close(), 1800);
    } catch (e) { etat.textContent = e.message; envoyer.disabled = false; }
  });

  document.body.append(fenetre);
  fenetre.showModal();
  texte.focus();
}
