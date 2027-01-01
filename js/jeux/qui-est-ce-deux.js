// « Qui est-ce ? » À DEUX, chacun sur son ordinateur (demande d'Anthony, 27/11/2026).
//  1. Le premier joueur choisit le paquet de cartes (machines, outillage, végétaux…).
//  2. Chaque joueur choisit EN SECRET la carte qu'il garde, parmi toutes les cartes du paquet. L'autre ordinateur ne
//     reçoit qu'une empreinte de ce choix (il ne peut pas la lire, mais il peut vérifier une proposition).
//  3. Chacun son tour : poser une question (l'autre répond Oui / Non sur son ordinateur), ou proposer une carte.
//     Le jeu vérifie TOUT SEUL : juste → la manche est gagnée ; faux → la carte se retourne et le tour passe.
//  3 manches ; trouver avec peu de questions rapporte plus de points.
import { h, vider } from '../dom.js';
import { sha256 } from '../en-commun.js';
import { comprendre } from './qui-est-ce.js';
import { marquerTour } from './tour-joueur.js';
import { son } from './sons-jeux.js';

const MANCHES = 3;

export function jouerADeux(zone, { paquets, joueurs, fin, table, categorie }) {
  const moi = table.indexMoi(), autre = 1 - moi;
  const scores = [0, 0];
  const empreinteDe = (joueur, nom) => sha256(`qui-est-ce:${table.graine}:${joueurs[joueur]}:${manche}:${nom}`);
  let paquet = null, manche = 0, secrets = [null, null], monSecret = null, qui = 0, enAttente = null, questions = [0, 0], finie = false;
  let retournees = new Set(), proposer = false;
  const historique = [];
  const message = h('p', { class: 'retour-question', role: 'status', 'aria-live': 'polite' });

  // ——— 1. Le paquet ———
  function choisirPaquet() {
    if (moi !== 0) { vider(zone, h('section', { class: 'carte' }, h('h2', {}, '🤔 Qui est-ce ?'), h('p', { class: 'doux' }, `${joueurs[0]} choisit le paquet de cartes…`))); return; }
    vider(zone, h('section', { class: 'carte choix-paquet' }, h('h2', {}, 'Quel paquet de cartes ?'),
      h('div', { class: 'choix-jeux' }, paquets.map(p => h('button', { type: 'button', class: ['choix-jeu', categorie === 'RV' && p.id === 'vegetaux' && 'actif'], onclick: () => table.coup({ type: 'paquet', id: p.id }) },
        h('span', { class: 'icone' }, p.icone), h('strong', {}, p.nom), h('span', { class: 'doux petit' }, `${p.cartes.length} cartes`))))));
  }

  // ——— 2. La carte secrète ———
  const vignette = (c, attrs = {}) => h('button', { type: 'button', class: ['carte-qui', c.image && 'avec-photo'], ...attrs },
    c.image ? h('img', { class: 'photo-qui', src: c.image, alt: '', loading: 'lazy', draggable: 'false' }) : h('span', { class: 'icone-qui', 'aria-hidden': 'true' }, c.icone),
    h('span', { class: 'nom-qui' }, c.nom.replace(/\s*\(.*\)$/, '')));
  function choisirSecret() {
    if (monSecret) { vider(zone, h('section', { class: 'carte' }, h('h2', {}, `Manche ${manche} / ${MANCHES}`), h('p', {}, `Ta carte secrète : ${monSecret.nom}.`), h('p', { class: 'doux' }, `On attend que ${joueurs[autre]} choisisse la sienne…`))); return; }
    vider(zone, h('section', { class: 'carte jeu-qui' },
      h('h2', {}, `Manche ${manche} / ${MANCHES} · Choisis ta carte secrète`),
      h('p', { class: 'consigne-qui' }, `Touche la carte que tu gardes. ${joueurs[autre]} devra la deviner : ne la montre pas !`),
      h('div', { class: ['grille-qui', `paquet-${paquet.id}`] }, paquet.cartes.map(c => h('div', { class: 'case-qui' }, vignette(c, { onclick: async () => {
        monSecret = c;
        table.coup({ type: 'secret', joueur: moi, manche, empreinte: await empreinteDe(moi, c.nom) });
        choisirSecret();
      } }))))));
  }

  // ——— 3. Le jeu ———
  function dessiner() {
    const aMoi = qui === moi && !enAttente && !finie;
    const grille = h('div', { class: ['grille-qui', `paquet-${paquet.id}`] }, paquet.cartes.map(c => h('div', { class: 'case-qui' },
      h('button', { type: 'button', class: ['carte-qui', c.image && 'avec-photo', retournees.has(c.nom) && 'retournee', proposer && 'proposable'], disabled: finie,
        'aria-pressed': String(retournees.has(c.nom)), 'aria-label': retournees.has(c.nom) ? `${c.nom} (retournée)` : c.nom,
        onclick: () => { if (proposer) { proposer = false; table.coup({ type: 'propose', joueur: moi, manche, nom: c.nom }); } else { son('carte'); retournees.has(c.nom) ? retournees.delete(c.nom) : retournees.add(c.nom); dessiner(); } } },
        c.image ? h('img', { class: 'photo-qui', src: c.image, alt: '', loading: 'lazy', draggable: 'false' }) : h('span', { class: 'icone-qui', 'aria-hidden': 'true' }, c.icone),
        h('span', { class: 'nom-qui' }, c.nom.replace(/\s*\(.*\)$/, ''))))));
    const champ = h('input', { type: 'text', class: 'champ-question', placeholder: 'Ex. : Est-ce un arbre ?', 'aria-label': 'Ta question', autocomplete: 'off', disabled: !aMoi });
    const demander = e => { e.preventDefault(); const t = champ.value.trim(); if (t && aMoi) table.coup({ type: 'question', joueur: moi, manche, texte: t.endsWith('?') ? t : `${t} ?` }); };
    const idees = h('details', { class: 'idees-qui-deux' }, h('summary', {}, '💡 Idées de questions'),
      h('div', { class: 'liste-idees' }, Object.values(paquet.questions).map(texte => h('button', { type: 'button', class: 'question-qui', disabled: !aMoi, onclick: () => table.coup({ type: 'question', joueur: moi, manche, texte }) }, texte))));
    // Répondre à la question de l'autre (Oui / Non), sur MON ordinateur seulement.
    const aRepondre = enAttente && enAttente.joueur === autre ? h('div', { class: 'carte repondre-qui' },
      h('p', {}, h('strong', {}, `${joueurs[autre]} demande : `), enAttente.texte),
      h('p', { class: 'doux petit' }, `Ta carte : ${monSecret?.nom}. Réponds honnêtement !`),
      h('div', { class: 'actions-village' },
        h('button', { type: 'button', class: 'bouton principal', onclick: () => table.coup({ type: 'reponse', joueur: moi, manche, oui: true }) }, '✅ Oui'),
        h('button', { type: 'button', class: 'bouton secondaire', onclick: () => table.coup({ type: 'reponse', joueur: moi, manche, oui: false }) }, '❌ Non'))) : null;
    const aQui = finie ? '' : enAttente ? (enAttente.joueur === moi ? `${joueurs[autre]} réfléchit à sa réponse…` : '') : qui === moi ? 'À toi : pose une question ou propose une carte.' : `${joueurs[qui]} joue…`;
    vider(zone,
      h('div', { class: 'statut-jeu' }, joueurs.map((j, i) => h('span', { class: ['joueur', i === qui && 'a-toi'] }, `${j}${i === moi ? ' (toi)' : ''} : ${scores[i]}`)), h('span', { class: 'message' }, `Manche ${manche} / ${MANCHES}`)),
      h('div', { class: 'carte jeu-qui' },
        h('h3', { class: 'titre-qui' }, `🤔 Qui est-ce ? · ${paquet.nom}`),
        h('p', { class: 'consigne-qui' }, `Ta carte secrète : ${monSecret?.nom ?? '?'}. Trouve celle de ${joueurs[autre]} ! Touche les cartes qui ne correspondent plus pour les retourner.`),
        aRepondre, h('p', { class: 'a-qui' }, aQui), grille, message,
        finie ? h('div', { class: 'suite-qui' }, h('button', { type: 'button', class: 'bouton principal', onclick: () => table.coup({ type: 'manche', apres: manche }) }, manche < MANCHES ? 'Manche suivante →' : 'Voir le résultat')) : null,
        h('div', { class: 'tuiles-qui' },
          h('button', { type: 'button', class: ['tuile-qui', proposer && 'actif'], disabled: !aMoi, onclick: () => { proposer = !proposer; message.textContent = proposer ? 'Touche la carte que tu proposes.' : ''; dessiner(); } },
            h('span', { class: 'icone-tuile', 'aria-hidden': 'true' }, '🙋'), h('span', { class: 'texte-tuile' }, 'Je propose une carte'))),
        idees,
        h('form', { class: 'poser-qui', onsubmit: demander },
          h('label', {}, `❓ Ta question pour ${joueurs[autre]} (réponse oui ou non)`),
          h('div', { class: 'ligne-question' }, champ, h('button', { type: 'submit', class: 'bouton principal', disabled: !aMoi }, 'Demander'))),
        h('ul', { class: 'historique-qui' }, historique.map(x => h('li', {}, x)))));
    marquerTour(zone, { joueurs, qui: enAttente ? 1 - enAttente.joueur : qui, table });   // une question en attente : c'est à l'autre de répondre
  }

  function nouvelleManche() {
    if (manche >= MANCHES) { fin(scores, { detail: `${joueurs[0]} : ${scores[0]} · ${joueurs[1]} : ${scores[1]}` }); return; }
    manche++; secrets = [null, null]; monSecret = null; retournees = new Set(); proposer = false; enAttente = null; finie = false;
    questions = [0, 0]; historique.length = 0; message.textContent = '';
    qui = (manche - 1) % 2;                              // chacun commence une manche à son tour
    choisirSecret();
  }

  table.surCoup(async c => {
    if (c.type === 'paquet' && !paquet) { paquet = paquets.find(p => p.id === c.id) ?? paquets[0]; nouvelleManche(); return; }
    if (!paquet || (c.manche !== undefined && c.manche !== manche)) return;
    if (c.type === 'secret' && !secrets[c.joueur]) {
      secrets[c.joueur] = c.empreinte;
      if (secrets[0] && secrets[1]) dessiner(); else if (!monSecret) choisirSecret();
      return;
    }
    if (!secrets[0] || !secrets[1]) return;
    if (c.type === 'question' && c.joueur === qui && !enAttente && !finie) {
      enAttente = { joueur: c.joueur, texte: c.texte }; questions[c.joueur]++;
      message.textContent = c.joueur === moi ? `${joueurs[autre]} va répondre…` : '';
      dessiner(); return;
    }
    if (c.type === 'reponse' && enAttente && c.joueur !== enAttente.joueur) {
      const demandeur = enAttente.joueur;
      son('petit');
      historique.unshift(`${joueurs[demandeur]} : ${enAttente.texte} → ${c.oui ? 'OUI' : 'NON'}`);
      // Aide : si la question est reconnue, les cartes qui ne correspondent plus se retournent toutes seules pour celui qui a demandé.
      if (demandeur === moi) {
        const r = comprendre(enAttente.texte, paquet);
        if (r) for (const carte of paquet.cartes) if ((carte.oui.includes(r.cle) !== r.inverse) !== c.oui) retournees.add(carte.nom);
        message.textContent = `${c.oui ? '✅ OUI' : '❌ NON'} ! Retourne les cartes qui ne correspondent plus.`;
      } else message.textContent = '';
      enAttente = null; qui = 1 - demandeur; dessiner(); return;
    }
    if (c.type === 'propose' && c.joueur === qui && !finie && !enAttente) {
      const juste = (await empreinteDe(1 - c.joueur, c.nom)) === secrets[1 - c.joueur];
      son(juste ? 'juste' : 'faux');
      if (juste) {
        finie = true;
        const gain = Math.max(2, 10 - questions[c.joueur]);
        scores[c.joueur] += gain;
        message.textContent = `🎉 ${c.joueur === moi ? 'Tu as trouvé' : `${joueurs[c.joueur]} a trouvé`} : ${c.nom} ! (+${gain} points)`;
      } else {
        if (c.joueur === moi) retournees.add(c.nom);
        message.textContent = `${c.joueur === moi ? 'Non' : `${joueurs[c.joueur]} propose ${c.nom} : non`}, ce n’est pas la bonne carte. Le tour passe.`;
        qui = 1 - c.joueur;
      }
      dessiner(); return;
    }
    if (c.type === 'manche' && c.apres === manche && finie) nouvelleManche();
  });

  choisirPaquet();
}
