// LA TÉLÉCOMMANDE PAR INTERNET de l'Atelier Paysage (30/11/2026) : pour le lycée, quand le téléphone n'est pas sur le
// même Wi-Fi que l'ordinateur. Elle passe par la base Firebase du site (Realtime Database) :
//  - elle LIT l'état de la projection (titre du cours, page, mots à dévoiler), écrit par l'Atelier ;
//  - elle AJOUTE des commandes (page suivante, écran noir, minuteur…), que l'Atelier exécute puis efface.
// Le code (64 caractères) vient du QR code de l'Atelier, dans le « # » de l'adresse : il n'est jamais envoyé au site,
// il reste dans ce téléphone. Aucune donnée d'élève ne passe ici.
const $ = s => document.querySelector(s);
const ecran = $('#ecran');
function h(balise, attrs = {}, ...enfants) {
  const el = document.createElement(balise);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = [v].flat().filter(Boolean).join(' ');
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const e of enfants.flat(Infinity)) if (e != null && e !== false) el.append(e instanceof Node ? e : document.createTextNode(String(e)));
  return el;
}
const vider = (el, ...enfants) => { el.replaceChildren(); el.append(...enfants.flat(Infinity).filter(e => e != null && e !== false).map(e => (e instanceof Node ? e : document.createTextNode(String(e))))); };
const lire = k => { try { return localStorage.getItem(k); } catch { return null; } };
const ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch { /* rien */ } };
function message(t) { const m = h('div', { class: 'message' }, t); document.body.append(m); setTimeout(() => m.remove(), 2200); }

// ——— Le code de la télécommande : dans l'adresse (QR code), puis gardé dans le téléphone ———
const CLE = /^[0-9a-f]{64}$/, HOTE = /^[a-z0-9-]+(\.[a-z0-9-]+)*\.(firebasedatabase\.app|firebaseio\.com)$/;
const duQr = new URLSearchParams(location.hash.slice(1));
if (CLE.test(duQr.get('c') ?? '') && HOTE.test(duQr.get('b') ?? '')) {
  ecrire('telecommande.cle', duQr.get('c')); ecrire('telecommande.hote', duQr.get('b'));
  history.replaceState(null, '', location.pathname);      // le code ne reste pas affiché dans l'adresse
}
const cle = lire('telecommande.cle'), hote = lire('telecommande.hote');
const pret = CLE.test(cle ?? '') && HOTE.test(hote ?? '');
const racine = pret ? `https://${hote}/telecommandes/${cle}` : null;

function sansCode(texte) {
  $('#etat-connexion').textContent = '';
  vider(ecran, h('section', { class: 'carte' },
    h('h1', {}, 'Relier ce téléphone'),
    texte ? h('p', { class: 'erreur' }, texte) : null,
    h('ol', {},
      h('li', {}, 'Sur l\'ordinateur, dans l\'Atelier, ouvrez l\'espace « Téléphone ».'),
      h('li', {}, 'Dans la partie « Par Internet (au lycée) », cliquez « Allumer ».'),
      h('li', {}, 'Scannez le QR code avec l\'appareil photo de ce téléphone.'))));
}

// ——— Envoyer une commande (liste fermée, vérifiée aussi par l'Atelier) ———
async function action(a, index) {
  try {
    // Sans « Content-Type » : requête simple, plus rapide (pas d'aller-retour de vérification).
    const r = await fetch(`${racine}/commandes.json`, { method: 'POST', body: JSON.stringify({ action: a, ...(index !== undefined ? { index } : {}), quand: { '.sv': 'timestamp' } }) });
    if (r.status === 401) { message('Code refusé : rescannez le QR code de l\'Atelier.'); return; }
    if (!r.ok) throw new Error(`Erreur ${r.status}`);
    navigator.vibrate?.(15);
  } catch { message('Pas de réseau : la commande n\'est pas partie.'); }
}

// ——— L'écran de la télécommande ———
let etat = null, connecte = false, refuse = false;
const vus = new Set();
let cleReponses = '';
const infos = h('div', { class: 'doux' }, 'Connexion…');
const reps = h('div', { class: 'reponses' });
const alerte = h('section', { class: 'carte alerte', hidden: true });
// Memory de l'Atelier (09/12/2026) : passer à la suite et valider la paire d'ici. Seule l'étape passe par Internet (pas de nom).
const MEM_TEXTE = { annonce: 'Touchez « Suite » pour continuer.', question: 'La paire est-elle juste ?', jeu: 'Les élèves retournent deux cartes.', fin: 'Partie terminée.' };
const memTexte = h('p', { class: 'doux petit' });
const memOui = h('button', { class: 'bouton memory-oui', onclick: () => action('memory', 'oui') }, '✓ C’est ça');
const memNon = h('button', { class: 'bouton memory-non', onclick: () => action('memory', 'non') }, '✗ C’est pas ça');
const memSuite = h('button', { class: 'bouton principal large', onclick: () => action('memory', 'suite') }, '▶ Suite');
const memCarte = h('section', { class: 'carte memory', hidden: true }, h('h2', {}, '🃏 Memory'), memTexte, h('div', { class: 'grille-2' }, memOui, memNon), memSuite);

function ligneOutil(nom, outil, ouvrirOutil, autres = []) {
  return h('div', { class: 'ligne-outil' }, h('span', {}, nom),
    ouvrirOutil ? h('button', { class: 'bouton petit', onclick: ouvrirOutil }, 'Ouvrir') : null,
    autres.map(([t, f]) => h('button', { class: 'bouton petit', onclick: f }, t)),
    h('button', { class: 'bouton petit fermer', onclick: () => action('fermerOutil', outil) }, '✕ Fermer'));
}

function dessinerEtat() {
  const vieux = etat?.maj && Date.now() - Number(etat.maj) > 90 * 1000;
  const probleme = refuse ? ['Ce code n\'est plus valable', 'Le code a été changé dans l\'Atelier. Rescannez le QR code de l\'espace « Téléphone » → « Par Internet ».']
    : !connecte ? ['Pas de connexion à Internet', 'Vérifiez que le téléphone a du réseau (Wi-Fi ou 4G/5G). La télécommande se reconnecte toute seule.']
      : !etat ? ['L\'Atelier n\'est pas relié', 'Sur l\'ordinateur : ouvrez l\'Atelier, espace « Téléphone », et vérifiez que « Par Internet » est allumée (● Allumée et reliée). L\'ordinateur doit avoir Internet.']
        : vieux ? ['L\'Atelier ne répond plus', 'L\'ordinateur a peut-être perdu Internet, ou l\'Atelier a été fermé. Les commandes envoyées maintenant ne seront pas faites.'] : null;
  alerte.hidden = !probleme;
  if (probleme) vider(alerte, h('h2', {}, probleme[0]), h('p', { class: 'petit' }, probleme[1]));
  $('#etat-connexion').textContent = probleme ? '○ pas relié' : '● relié';
  const p = etat;
  const m = p?.memory;
  memCarte.hidden = !m;
  if (m) { memTexte.textContent = MEM_TEXTE[m.etape] ?? ''; memOui.disabled = memNon.disabled = m.etape !== 'question'; memSuite.disabled = m.etape !== 'annonce'; }
  vider(infos, p?.titre ? [h('strong', {}, p.titre), p.index != null ? ` — page ${p.index + 1} / ${p.total}` : '']
    : p?.ouverte ? 'Tableau projeté sans cours : les outils ci-dessous marchent.'
      : p ? 'Aucun cours projeté pour l\'instant. Dans l\'Atelier, ouvrez un cours puis « Projeter ».' : '—');
  const k = `${p?.titre}-${p?.index}`;
  if (k !== cleReponses) { cleReponses = k; vus.clear(); }
  const liste = Array.isArray(p?.reponses) ? p.reponses : Object.values(p?.reponses ?? {});
  vider(reps, liste.length ? liste.map((t, i) => h('button', { type: 'button', class: ['reponse', vus.has(i) && 'vu'],
    onclick: ev => { action('devoilerUn', i); if (vus.has(i)) vus.delete(i); else vus.add(i); ev.currentTarget.classList.toggle('vu'); } }, t || `Réponse ${i + 1}`))
    : h('span', { class: 'doux petit' }, 'Pas de mot à trouver sur cette page.'));
}

function telecommande() {
  vider(ecran, alerte, memCarte,
    h('section', { class: 'carte' }, infos),
    h('div', { class: 'fleches' }, h('button', { class: 'bouton', onclick: () => action('precedente') }, '◀'), h('button', { class: 'bouton principal', onclick: () => action('suivante') }, '▶')),
    h('section', { class: 'carte' }, h('h2', {}, 'Montrer une réponse'), h('p', { class: 'doux petit' }, 'Touchez un mot pour le dévoiler au tableau, dans l\'ordre que vous voulez.'), reps),
    h('div', { class: 'grille-2' },
      h('button', { class: 'bouton', onclick: () => action('devoiler') }, '👁 Tout le corrigé'),
      h('button', { class: 'bouton', onclick: () => action('noir') }, '◼ Écran noir'),
      h('button', { class: 'bouton', onclick: () => action('tirage') }, '🎲 Tirage au sort'),
      h('button', { class: 'bouton', onclick: () => action('confettis') }, '🎉 Bravo !')),
    h('div', { class: 'grille-3' }, [1, 3, 5].map(m => h('button', { class: 'bouton', onclick: () => action('minuteur', m * 60) }, `⏳ ${m} min`))),
    h('section', { class: 'carte' }, h('h2', {}, 'Outils au tableau'),
      h('div', { class: 'outils-tableau' },
        ligneOutil('⏳ Minuteur', 'minuteur'),
        ligneOutil('⏱ Chrono', 'chrono', () => action('chrono', 'ouvrir'), [['▶ ⏸', () => action('chrono', 'marche')], ['0', () => action('chrono', 'zero')]]),
        ligneOutil('🗺 Plan de classe', 'plan', () => action('plan')),
        ligneOutil('🎲 Tirage au sort', 'tirage', () => action('tirage')),
        // Idée 233 (16/12/2026) : les outils ne sont plus sur l'écran projeté, ils se commandent d'ici.
        ligneOutil('👥 Groupes', 'groupes', null, [2, 3, 4].map(n => [`par ${n}`, () => action('groupes', n)])),
        ligneOutil('🚦 Bruit', 'feu', null, [['🟢', () => action('feu', 'vert')], ['🟠', () => action('feu', 'orange')], ['🔴', () => action('feu', 'rouge')]]),
        ligneOutil('🌿 Végétal du jour', 'vegetal', () => action('vegetal', 'montrer'), [['Le nom', () => action('vegetal', 'devoiler')]])),
      h('button', { class: 'bouton large', onclick: () => action('fermerOutil', 'tout') }, '✕ Fermer tous les outils')),
    h('button', { class: 'bouton large', onclick: () => action('fermer') }, '✕ Quitter la projection'),
    h('p', { class: 'doux petit' }, 'Télécommande par Internet : seulement le cours projeté et les outils. Les comptes rendus et les cartes se font avec le téléphone sur le Wi-Fi de l\'ordinateur.'));
  dessinerEtat();

  // L'état de la projection, prévenu tout de suite à chaque changement (flux de la Realtime Database).
  const flux = new EventSource(`${racine}/etat.json`);
  const appliquer = (chemin, valeur, remplacer) => {
    if (chemin === '/') { etat = remplacer ? valeur : { ...(etat ?? {}), ...(valeur ?? {}) }; return; }
    const cles = chemin.split('/').filter(Boolean);
    etat = etat ?? {};
    let o = etat;
    for (const c of cles.slice(0, -1)) o = o[c] = (o[c] && typeof o[c] === 'object') ? o[c] : {};
    if (valeur === null && remplacer) delete o[cles.at(-1)]; else o[cles.at(-1)] = valeur;
  };
  flux.addEventListener('put', ev => { const d = JSON.parse(ev.data); appliquer(d.path, d.data, true); connecte = true; refuse = false; dessinerEtat(); });
  flux.addEventListener('patch', ev => { const d = JSON.parse(ev.data); appliquer(d.path, d.data, false); dessinerEtat(); });
  flux.addEventListener('cancel', () => { refuse = true; dessinerEtat(); flux.close(); });
  flux.addEventListener('open', () => { connecte = true; dessinerEtat(); });
  flux.addEventListener('error', () => { connecte = false; dessinerEtat(); });
  setInterval(dessinerEtat, 5000);      // « l'Atelier ne répond plus » apparaît même sans nouvel événement
}

if (pret) telecommande(); else sansCode();
