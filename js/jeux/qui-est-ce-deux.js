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
import { sonQui } from './qui-est-ce-sons.js';
import * as Anim from './qui-est-ce-anim.js';   // les mouvements de papier (idée 341)
import { scene, photo, nomCourt, tampon, picto, choixPaquet, jardiniers } from './qui-est-ce-decor.js';

const MANCHES = 3;

export function jouerADeux(zone, { paquets, joueurs, fin, table, categorie }) {
  const moi = table.indexMoi(), autre = 1 - moi;
  const scores = [0, 0];
  const jardinier = jardiniers(joueurs.length, table.graine, table.avatars);   // les mêmes sur les deux ordinateurs
  const empreinteDe = (joueur, nom) => sha256(`qui-est-ce:${table.graine}:${joueurs[joueur]}:${manche}:${nom}`);
  let paquet = null, manche = 0, secrets = [null, null], monSecret = null, qui = 0, enAttente = null, questions = [0, 0], finie = false, trouvee = null;
  let retournees = new Set(), proposer = false;
  const historique = [];
  const message = h('p', { class: 'retour-question', role: 'status', 'aria-live': 'polite' });

  // ——— 1. Le paquet ———
  function choisirPaquet() {
    if (moi !== 0) { vider(zone, h('section', { class: 'carte papier-qui' }, h('h2', {}, 'Qui est-ce ?'), h('p', { class: 'doux' }, `${joueurs[0]} choisit le paquet de cartes…`))); return; }
    vider(zone, choixPaquet(paquets, categorie, p => table.coup({ type: 'paquet', id: p.id })));
    Anim.ouvrirEventails(zone);
  }

  // ——— 2. La carte secrète ———
  const vignette = (c, attrs = {}) => h('button', { type: 'button', class: ['carte-qui', c.image && 'avec-photo'], ...attrs },
    photo(c), h('span', { class: 'nom-qui sans-lignes' }, nomCourt(c)));
  function choisirSecret() {
    if (monSecret) { vider(zone, h('section', { class: 'carte papier-qui' }, h('h2', {}, `Manche ${manche} / ${MANCHES}`), h('p', {}, `Ta carte secrète : ${monSecret.nom}.`), h('p', { class: 'doux' }, `On attend que ${joueurs[autre]} choisisse la sienne…`))); return; }
    vider(zone, h('section', { class: 'carte jeu-qui papier-qui' },
      h('h2', {}, `Manche ${manche} / ${MANCHES} · Choisis ta carte secrète`),
      h('p', { class: 'consigne-qui' }, `Touche la carte que tu gardes. ${joueurs[autre]} devra la deviner : ne la montre pas !`),
      h('div', { class: ['grille-qui', `paquet-${paquet.id}`] }, paquet.cartes.map(c => h('div', { class: 'case-qui' }, vignette(c, { onclick: async () => {
        const prise = Anim.saisir(zone, paquet.cartes.indexOf(c));
        monSecret = c; sonQui('garder');
        table.coup({ type: 'secret', joueur: moi, manche, empreinte: await empreinteDe(moi, c.nom) });
        if (!secrets[0] || !secrets[1]) { choisirSecret(); Anim.garder(prise, zone); }   // l'autre a déjà choisi : la partie est commencée
      } }))))));
  }

  // ——— 3. Le jeu ———
  function dessiner() {
    const aMoi = qui === moi && !enAttente && !finie;
    const grille = h('div', { class: ['grille-qui', `paquet-${paquet.id}`] }, paquet.cartes.map(c => h('div', { class: 'case-qui' },
      h('button', { type: 'button', class: ['carte-qui', c.image && 'avec-photo', retournees.has(c.nom) && 'retournee', proposer && 'proposable'], disabled: finie,
        'aria-pressed': String(retournees.has(c.nom)), 'aria-label': retournees.has(c.nom) ? `${c.nom} (retournée)` : c.nom,
        onclick: () => { if (proposer) { proposer = false; table.coup({ type: 'propose', joueur: moi, manche, nom: c.nom }); } else { sonQui(retournees.has(c.nom) ? 'releve' : 'couche'); retournees.has(c.nom) ? retournees.delete(c.nom) : retournees.add(c.nom); dessiner(); Anim.basculerCartes(zone, [paquet.cartes.indexOf(c)]); } } },
        photo(c), h('span', { class: 'nom-qui sans-lignes' }, nomCourt(c))))));
    const champ = h('input', { type: 'text', class: 'champ-question', placeholder: 'Ex. : Est-ce un arbre ?', 'aria-label': 'Ta question', autocomplete: 'off', disabled: !aMoi });
    const demander = e => { e.preventDefault(); const t = champ.value.trim(); if (t && aMoi) table.coup({ type: 'question', joueur: moi, manche, texte: t.endsWith('?') ? t : `${t} ?` }); };
    const idees = h('details', { class: 'idees-qui-deux' }, h('summary', { onclick: () => { sonQui(idees.open ? 'replier' : 'deplier'); if (!idees.open) requestAnimationFrame(() => Anim.deplier(idees.querySelector('.liste-idees'))); } }, '💡 Idées de questions'),
      h('div', { class: 'liste-idees' }, Object.values(paquet.questions).map(texte => h('button', { type: 'button', class: 'question-qui', disabled: !aMoi, onclick: () => table.coup({ type: 'question', joueur: moi, manche, texte }) }, texte))));
    // Répondre à la question de l'autre (Oui / Non), sur MON ordinateur seulement : une fenêtre devant les cartes, qui
    // disparaît dès qu'on a répondu (demande d'Anthony, 01/01/2027).
    const repondre = oui => table.coup({ type: 'reponse', joueur: moi, manche, oui });
    const aRepondre = enAttente && enAttente.joueur === autre ? h('div', { class: 'voile-qui' },
      h('div', { class: 'repondre-qui', role: 'dialog', tabindex: '-1', 'aria-label': `${joueurs[autre]} te demande : ${enAttente.texte}` },
        h('p', { class: 'demande-qui' }, jardinier(autre), h('span', {}, `${joueurs[autre]} te demande :`)),
        h('p', { class: 'grande-demande-qui' }, enAttente.texte),
        monSecret ? h('div', { class: 'rappel-qui' }, photo(monSecret), h('span', {}, 'Ta carte : ', h('strong', {}, nomCourt(monSecret)))) : null,
        h('div', { class: 'choix-reponse-qui' },
          h('button', { type: 'button', class: 'oui', onclick: () => repondre(true) }, 'Oui'),
          h('button', { type: 'button', class: 'non', onclick: () => repondre(false) }, 'Non')))) : null;
    if (aRepondre) grille.inert = true;
    const aQui = finie ? '' : enAttente ? (enAttente.joueur === moi ? `${joueurs[autre]} réfléchit à sa réponse…` : '') : qui === moi ? 'À toi : pose une question ou propose une carte.' : `${joueurs[qui]} joue…`;
    vider(zone,
      h('div', { class: 'statut-jeu' }, joueurs.map((j, i) => h('span', { class: ['joueur', i === qui && 'a-toi'] }, jardinier(i), `${j}${i === moi ? ' (toi)' : ''} : ${scores[i]}`)), h('span', { class: 'message' }, `Manche ${manche} / ${MANCHES}`)),
      h('div', { class: 'carte jeu-qui papier-qui' },
        h('h3', { class: 'titre-qui' }, `Qui est-ce ? · ${paquet.nom}`),
        h('div', { class: 'reperes-qui' },
          h('div', { class: 'repere-qui ma-carte-qui' }, monSecret ? photo(monSecret) : null, h('div', {}, h('span', {}, 'Ta carte secrète'), h('strong', {}, monSecret ? nomCourt(monSecret) : '?'))),
          h('div', { class: 'repere-qui' }, jardinier(autre), h('div', {}, h('strong', {}, `Trouve la carte de ${joueurs[autre]}`), h('p', {}, 'Touche les cartes qui ne correspondent plus pour les retourner.')))),
        scene(finie ? trouvee : null), h('p', { class: 'a-qui' }, aQui), h('div', { class: 'plateau-qui' }, grille, aRepondre), message,
        finie ? h('div', { class: 'suite-qui' }, h('button', { type: 'button', class: 'bouton principal', onclick: () => table.coup({ type: 'manche', apres: manche }) }, manche < MANCHES ? 'Manche suivante →' : 'Voir le résultat')) : null,
        h('div', { class: 'tuiles-qui' },
          h('button', { type: 'button', class: ['tuile-qui', proposer && 'actif'], disabled: !aMoi, onclick: () => { proposer = !proposer; sonQui(proposer ? 'prendre' : 'replier'); message.textContent = proposer ? 'Touche la carte que tu proposes.' : ''; dessiner(); if (proposer) Anim.soulever(zone.querySelector('.tuile-qui')); } },
            picto('proposer'), h('span', { class: 'texte-tuile sans-lignes' }, 'J’ai trouvé la carte de l’adversaire, je veux la proposer'))),
        idees,
        h('form', { class: 'poser-qui', onsubmit: demander },
          h('label', {}, `❓ Ta question pour ${joueurs[autre]} (réponse oui ou non)`),
          h('div', { class: 'ligne-question' }, champ, h('button', { type: 'submit', class: 'bouton principal', disabled: !aMoi }, 'Demander'))),
        h('ul', { class: 'historique-qui' }, historique.map(([texte, oui]) => h('li', {}, `${texte} `, tampon(oui))))));
    montrerDemande(aRepondre?.firstElementChild);
    marquerTour(zone, { joueurs, qui: enAttente ? 1 - enAttente.joueur : qui, table });   // une question en attente : c'est à l'autre de répondre
    Anim.saluer(zone);
  }

  // La fenêtre de la question : on l'amène à l'écran si elle n'y est pas, sans choisir de réponse à la place de l'élève.
  function montrerDemande(fenetre) {
    if (!fenetre) return;
    fenetre.focus({ preventScroll: true });
    const r = fenetre.getBoundingClientRect();
    if (r.top < 0 || r.bottom > innerHeight) fenetre.scrollIntoView({ block: 'center' });
  }

  function nouvelleManche() {
    if (manche >= MANCHES) { fin(scores, { detail: `${joueurs[0]} : ${scores[0]} · ${joueurs[1]} : ${scores[1]}` }); return; }
    sonQui('eventail');
    manche++; secrets = [null, null]; monSecret = null; retournees = new Set(); proposer = false; enAttente = null; finie = false;
    questions = [0, 0]; historique.length = 0; message.textContent = '';
    qui = (manche - 1) % 2;                              // chacun commence une manche à son tour
    choisirSecret();
    Anim.etaler(zone);
  }

  table.surCoup(async c => {
    if (c.type === 'paquet' && !paquet) { paquet = paquets.find(p => p.id === c.id) ?? paquets[0]; nouvelleManche(); return; }
    if (!paquet || (c.manche !== undefined && c.manche !== manche)) return;
    if (c.type === 'secret' && !secrets[c.joueur]) {
      secrets[c.joueur] = c.empreinte;
      if (secrets[0] && secrets[1]) { sonQui('paysage'); dessiner(); Anim.deplierPaysage(zone); } else if (!monSecret) choisirSecret();
      return;
    }
    if (!secrets[0] || !secrets[1]) return;
    if (c.type === 'question' && c.joueur === qui && !enAttente && !finie) {
      enAttente = { joueur: c.joueur, texte: c.texte }; questions[c.joueur]++;
      sonQui(c.joueur === moi ? 'question' : 'fenetre');
      message.textContent = c.joueur === moi ? `${joueurs[autre]} va répondre…` : '';
      const depart = zone.querySelector('.ligne-question')?.getBoundingClientRect();
      dessiner();
      if (c.joueur === moi) Anim.envoyerMot(depart, zone); else Anim.ouvrirFenetre(zone);
      return;
    }
    if (c.type === 'reponse' && enAttente && c.joueur !== enAttente.joueur) {
      const demandeur = enAttente.joueur;
      const avant = new Set(retournees), voile = zone.querySelector('.voile-qui');
      historique.unshift([`${joueurs[demandeur]} : ${enAttente.texte}`, c.oui]);
      // Aide : si la question est reconnue, les cartes qui ne correspondent plus se retournent toutes seules pour celui qui a demandé.
      if (demandeur === moi) {
        const r = comprendre(enAttente.texte, paquet);
        if (r) for (const carte of paquet.cartes) if ((carte.oui.includes(r.cle) !== r.inverse) !== c.oui) retournees.add(carte.nom);
        vider(message, tampon(c.oui), ' ', h('span', {}, 'Retourne les cartes qui ne correspondent plus.'));
      } else message.textContent = '';
      const cartes = retournees.size > avant.size;   // mes cartes se couchent toutes seules : on l'entend aussi
      sonQui(c.oui ? (cartes ? 'ouiCascade' : 'oui') : (cartes ? 'nonCascade' : 'non'));
      enAttente = null; qui = 1 - demandeur; dessiner();
      if (demandeur === moi) {
        Anim.tamponner(message.querySelector('.tampon-qui')); Anim.apparaitre(zone.querySelector('.historique-qui li'));
        Anim.basculerCartes(zone, paquet.cartes.flatMap((x, k) => (retournees.has(x.nom) && !avant.has(x.nom) ? [k] : [])), 460);
      } else { Anim.effacerFenetre(voile, zone); Anim.tamponner(zone.querySelector('.historique-qui .tampon-qui')); }
      return;
    }
    if (c.type === 'propose' && c.joueur === qui && !finie && !enAttente) {
      const juste = (await empreinteDe(1 - c.joueur, c.nom)) === secrets[1 - c.joueur];
      sonQui(juste ? 'trouvee' : 'ratee');
      const numero = paquet.cartes.findIndex(x => x.nom === c.nom), prise = juste ? Anim.saisir(zone, numero) : null;
      const aCoucher = c.joueur === moi && !retournees.has(c.nom);
      if (juste) {
        finie = true; trouvee = paquet.cartes.find(x => x.nom === c.nom);
        const gain = Math.max(2, 10 - questions[c.joueur]);
        scores[c.joueur] += gain;
        message.textContent = `🎉 ${c.joueur === moi ? 'Tu as trouvé' : `${joueurs[c.joueur]} a trouvé`} : ${c.nom} ! (+${gain} points)`;
      } else {
        if (c.joueur === moi) retournees.add(c.nom);
        message.textContent = `${c.joueur === moi ? 'Non' : `${joueurs[c.joueur]} propose ${c.nom} : non`}, ce n’est pas la bonne carte. Le tour passe.`;
        qui = 1 - c.joueur;
      }
      dessiner();
      if (juste) Anim.trouver(prise, zone); else Anim.refuser(zone, numero, aCoucher);
      return;
    }
    if (c.type === 'manche' && c.apres === manche && finie) nouvelleManche();
  });

  choisirPaquet();
}
