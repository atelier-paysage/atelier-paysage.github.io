// Le « Horti’Jardi Poursuit » (d'après le Trivial Poursuit papier d'Anthony), refait le 27/11/2026 :
//   - les élèves ont coché de 3 à 6 CHAPITRES (cours du site, ou thèmes des cartes papier d'Anthony) : une couleur
//     par chapitre, sur le plateau et dans le camembert ;
//   - chacun choisit son PION (forme et couleur : jamais deux fois la même) ;
//   - à son tour, on lance le dé, on avance sur le PLATEAU : la couleur de la case donne le chapitre de la question ;
//   - le CAMEMBERT a 3 morceaux par chapitre : il faut 3 bonnes réponses dans chaque chapitre pour le remplir ;
//   - bonne réponse : un morceau se remplit et on rejoue (3 fois de suite au plus) ; le premier camembert plein gagne.
//   - en coopération : un camembert commun, à remplir en 40 questions au plus.
// Questions : celles des cours (QCM, corrigés tout seuls) ou des cartes papier (réponse ouverte : on regarde la
// réponse, puis le groupe dit si c'était juste). Sur le même ordinateur ou chacun sur le sien (table de jeu).
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { creerTable } from './table.js';
import { questionsDuChapitre } from './paquet.js';
import { FORMES, COULEURS, pionSvg, hexDe } from './pions.js';

const PARTS = 3, SERIE_MAX = 3, CASES = 20, QUESTIONS_COOP_MOYEN = 40, TOURS_MAX = 25;   // en équipe : nombre de questions selon le niveau (jeux/objectifs.js, idée 190)
const TEINTES = ['#2e7d32', '#1565c0', '#c62828', '#f9a825', '#6a1b9a', '#00838f'];

// Le camembert : un secteur par chapitre, coupé en 3 morceaux (remplis selon le nombre de bonnes réponses).
export function camembert(themes, remplis, taille = 64) {
  const n = themes.length, r = 28, cx = 32, cy = 32;
  const pt = a => `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
  let s = '';
  themes.forEach((t, i) => {
    for (let k = 0; k < PARTS; k++) {
      const a1 = ((i * PARTS + k) / (n * PARTS)) * Math.PI * 2 - Math.PI / 2, a2 = ((i * PARTS + k + 1) / (n * PARTS)) * Math.PI * 2 - Math.PI / 2;
      const plein = (remplis[t.id] ?? 0) > k;
      s += `<path d="M${cx} ${cy} L${pt(a1)} A${r} ${r} 0 0 1 ${pt(a2)} Z" fill="${plein ? t.couleur : '#ece8de'}" stroke="#fff" stroke-width="${k === PARTS - 1 ? 2 : 0.7}"/>`;
    }
  });
  return `<svg viewBox="0 0 64 64" width="${taille}" height="${taille}" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#fff" stroke="#c9b48a" stroke-width="2"/>${s}</svg>`;
}

// Les cases du plateau : une boucle de 20 cases autour d'un rectangle (6 en haut, 4 à droite, 6 en bas, 4 à gauche).
function positions() {
  const p = [];
  for (let i = 0; i < 6; i++) p.push([i, 0]);
  for (let i = 1; i <= 4; i++) p.push([5, i]);
  for (let i = 5; i >= 0; i--) p.push([i, 5]);
  for (let i = 4; i >= 1; i--) p.push([0, i]);
  return p;
}
const POS = positions();

export async function jouer(zone, { joueurs, fin, coop = false, chapitres = [], questionsCoop: QUESTIONS_COOP = QUESTIONS_COOP_MOYEN, table = creerTable({ joueurs }) }) {
  // ——— Les chapitres et leurs questions ———
  const { themes: cartesPapier } = await D.lireJSON('trivial.json').catch(() => ({ themes: [] }));
  const cours = await D.tousLesCours();
  const themes = [];
  for (const [i, id] of chapitres.entries()) {
    const papier = id.startsWith('theme:') ? cartesPapier.find(t => `theme:${t.id}` === id) : null;
    const questions = papier ? papier.questions.map(q => ({ question: q.question, nb: q.nb, reponse: q.reponse }))
      : (await questionsDuChapitre(id)).map(q => ({ question: q.question, choix: q.choix, bonne: q.bonne, explication: q.explication }));
    const titre = papier ? papier.nom : (cours.find(c => c.id === id)?.titreCourt ?? cours.find(c => c.id === id)?.titre ?? id);
    if (questions.length) themes.push({ id, nom: titre, couleur: TEINTES[i % TEINTES.length], questions: table.melanger(questions), suivante: 0 });
  }
  if (themes.length < 3) { vider(zone, h('p', { class: 'carte doux' }, 'Il faut au moins 3 chapitres qui ont des questions.')); return; }
  const couleurCase = k => themes[k % themes.length];
  const prochaine = t => t.questions[t.suivante++ % t.questions.length];

  const pions = joueurs.map(() => null);                        // { forme, couleur }
  const places = joueurs.map(() => 0);
  const camemberts = coop ? [{}] : joueurs.map(() => ({}));
  const camembertDe = i => camemberts[coop ? 0 : i];
  const plein = i => themes.every(t => (camembertDe(i)[t.id] ?? 0) >= PARTS);
  let qui = 0, serie = 0, posees = 0, tour = 1, etape = 'pions', question = null, gagnant = null, termine = false;

  // ——— 1. Le choix des pions ———
  function choisirPions() {
    const prises = pions.filter(Boolean);
    const aChoisir = joueurs.map((_, i) => i).filter(i => !pions[i] && table.peutJouer(i));
    if (!aChoisir.length) {
      vider(zone, h('section', { class: 'carte' }, h('h2', {}, '🧀 Les pions'), h('p', { class: 'doux' }, 'On attend que les autres joueurs choisissent leur pion…'), legendePions()));
      return;
    }
    const i = aChoisir[0];
    let forme = Object.keys(FORMES).find(f => !prises.some(p => p.forme === f));
    let couleur = COULEURS.find(c => !prises.some(p => p.couleur === c.id))?.id;
    const apercu = h('span', { class: 'apercu-pion' });
    const majApercu = () => { apercu.innerHTML = pionSvg(forme, couleur, 56); zone.querySelectorAll('[data-forme]').forEach(b => b.classList.toggle('actif', b.dataset.forme === forme)); zone.querySelectorAll('[data-couleur]').forEach(b => b.classList.toggle('actif', b.dataset.couleur === couleur)); };
    vider(zone, h('section', { class: 'carte choix-pions' },
      h('h2', {}, `${joueurs.length > 1 ? `${joueurs[i]}, choisis` : 'Choisis'} ton pion`),
      h('p', { class: 'doux' }, 'Une forme et une couleur. Celles déjà prises par un camarade sont grisées.'),
      h('div', { class: 'grille-pions' }, Object.entries(FORMES).map(([cle, f]) => h('button', { type: 'button', class: 'bouton-pion', 'data-forme': cle, disabled: prises.some(p => p.forme === cle), title: f.nom, 'aria-label': f.nom,
        onclick: () => { forme = cle; majApercu(); }, html: `${pionSvg(cle, couleur ?? 'noir', 36)}<span>${f.nom}</span>` }))),
      h('div', { class: 'grille-couleurs' }, COULEURS.map(c => h('button', { type: 'button', class: 'bouton-couleur', 'data-couleur': c.id, disabled: prises.some(p => p.couleur === c.id), title: c.nom, 'aria-label': c.nom, style: `--c:${c.hex}`,
        onclick: () => { couleur = c.id; majApercu(); zone.querySelectorAll('.bouton-pion').forEach(b => { b.querySelector('svg').outerHTML = pionSvg(b.dataset.forme, couleur, 36); }); } }))),
      h('div', { class: 'ligne-apercu' }, apercu, h('button', { type: 'button', class: 'bouton principal', onclick: () => table.coup({ type: 'pion', joueur: i, forme, couleur }) }, 'C’est mon pion ✓')),
      legendePions()));
    majApercu();
  }
  const legendePions = () => h('ul', { class: 'liste-joueurs' }, joueurs.map((j, i) => h('li', { html: `${pions[i] ? pionSvg(pions[i].forme, pions[i].couleur, 22) : '⏳'} ${j}` })));

  // ——— 2. Le plateau ———
  function plateau() {
    const T = 52, marge = 6;
    let s = '';
    POS.forEach(([x, y], k) => {
      const t = couleurCase(k);
      s += `<rect x="${marge + x * T}" y="${marge + y * T}" width="${T - 4}" height="${T - 4}" rx="9" fill="${t.couleur}" opacity="0.88"/>`;
      if (k === 0) s += `<text x="${marge + x * T + (T - 4) / 2}" y="${marge + y * T + 17}" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">Départ</text>`;
    });
    places.forEach((p, i) => {
      if (!pions[i]) return;
      const [x, y] = POS[p % CASES];
      const decal = [[4, 4], [24, 4], [4, 24], [24, 24], [14, 14], [4, 14], [24, 14], [14, 4]][i % 8];
      s += `<g transform="translate(${marge + x * T + decal[0] - 2} ${marge + y * T + decal[1] - 2})"><circle cx="11" cy="11" r="12" fill="#fff" opacity=".92"/><g transform="translate(-1 -1)">${pionSvg(pions[i].forme, pions[i].couleur, 24).replace(/^<svg[^>]*>|<\/svg>$/g, '').replace('<g ', '<g transform="scale(1)" ')}</g></g>`;
    });
    // Au centre : le camembert de celui qui joue.
    s += `<g transform="translate(${marge + 2 * T - 2} ${marge + 2 * T - 2}) scale(${(T * 2) / 64})">${camembert(themes, camembertDe(qui), 64).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`;
    return `<svg class="plateau-trivial" viewBox="0 0 ${6 * T + marge * 2} ${6 * T + marge * 2}" role="img" aria-label="Le plateau : ${joueurs.map((j, i) => `${j} case ${places[i]}`).join(', ')}">${s}</svg>`;
  }
  const legende = () => h('div', { class: 'legende-trivial' }, (coop ? [0] : joueurs.map((_, i) => i)).map(i => h('div', { class: ['joueur-trivial', !coop && i === qui && 'a-toi'] },
    h('span', { html: camembert(themes, camembertDe(i), 46) }), h('span', { html: coop ? 'L’équipe' : `${pions[i] ? pionSvg(pions[i].forme, pions[i].couleur, 18) : ''} ${joueurs[i]}` }))));

  function dessiner(contenuAction) {
    const moiDeJouer = table.peutJouer(qui);
    const action = contenuAction ?? h('div', { class: 'action-trivial' },
      h('p', { class: 'a-qui' }, joueurs.length > 1 ? (table.enLigne && !moiDeJouer ? `${joueurs[qui]} lance le dé…` : `À ${table.enLigne ? 'toi' : joueurs[qui]} de jouer${coop ? ' (pour l’équipe)' : ''}`) : 'À toi'),
      h('button', { type: 'button', class: 'bouton principal', disabled: !moiDeJouer, onclick: () => table.coup({ type: 'de', tour: posees, valeur: 1 + Math.floor(Math.random() * 6) }) }, '🎲 Lancer le dé'));
    vider(zone,
      h('div', { class: 'statut-jeu' }, h('span', { class: 'message' }, coop ? `Questions : ${posees} / ${QUESTIONS_COOP}` : `Tour ${tour} / ${TOURS_MAX}`),
        h('button', { type: 'button', class: 'bouton secondaire bouton-fin-partie', onclick: () => table.coup({ type: 'fin' }) }, '🏁 Fin de partie')),
      legende(),
      h('div', { class: 'carte trivial trivial-plateau' },
        h('div', { class: 'cadre-plateau-trivial', html: plateau() }),
        h('div', {},
          h('div', { class: 'themes-trivial' }, themes.map(t => h('span', { class: 'theme-trivial', style: `--c:${t.couleur}` }, `${t.nom} · ${camembertDe(qui)[t.id] ?? 0}/${PARTS}`))),
          action)));
  }

  function poser(t) {
    const q = prochaine(t), moiDeJouer = table.peutJouer(qui);
    question = { t, q, repondue: false, ordre: q.choix ? table.melanger(q.choix.map((texte, i) => ({ texte, bonne: i === q.bonne }))) : null };
    const bloc = h('div', { class: 'question-trivial', style: `--c:${t.couleur}` }, h('p', { class: 'theme-question' }, t.nom), h('h3', {}, q.question),
      q.nb ? h('p', { class: 'nb-reponses' }, `${q.nb} réponse${q.nb > 1 ? 's' : ''} attendue${q.nb > 1 ? 's' : ''}`) : null);
    const zoneReponse = h('div', { class: 'zone-reponse-trivial' });
    question.zoneReponse = zoneReponse;
    if (question.ordre) {
      question.boutons = question.ordre.map((o, i) => h('button', { type: 'button', class: 'reponse-duel', disabled: !moiDeJouer, onclick: () => table.coup({ type: 'reponse', tour: posees, i }) }, o.texte));
      dessiner(h('div', { class: 'action-trivial' }, bloc, h('div', { class: 'reponses-duel' }, question.boutons), zoneReponse));
    } else {
      // Carte papier : réponse à voix haute, puis on regarde la réponse ; le GROUPE décide (en ligne : n'importe quel joueur).
      vider(zoneReponse, h('button', { type: 'button', class: 'bouton secondaire', onclick: () => table.coup({ type: 'voir', tour: posees }) }, '👀 Voir la réponse'));
      dessiner(h('div', { class: 'action-trivial' }, bloc, zoneReponse));
    }
  }

  // reponses : chaque question posée, qui y a répondu et si c'était juste (questions ratées revues, idée 192).
  const resultats = [];
  function apresReponse(juste) {
    if (question.q.choix) resultats.push({ qui, q: question.q, juste: !!juste });
    const t = question.t, cam = camembertDe(qui), avant = cam[t.id] ?? 0;
    question.repondue = true;
    if (juste) { cam[t.id] = Math.min(PARTS, avant + 1); serie++; }
    if (plein(qui) && !coop) gagnant = qui;
    const encore = juste && serie < SERIE_MAX && gagnant === null && !(coop && plein(0));
    zone.querySelector('.legende-trivial')?.replaceWith(legende());
    vider(question.zoneReponse,
      h('p', { class: 'retour-question' }, juste ? (avant >= PARTS ? `Bravo ! (le chapitre « ${t.nom} » était déjà plein)` : `🧀 Bravo ! Un morceau « ${t.nom} » : ${cam[t.id]}/${PARTS}.`) : 'Pas tout à fait… À la prochaine !',
        question.q.explication ? h('span', { class: 'doux petit' }, ` ${question.q.explication}`) : null),
      h('div', { class: 'actions-village' },
        h('button', { type: 'button', class: 'bouton principal', onclick: () => table.coup({ type: 'suite', tour: posees, encore }) }, gagnant !== null || (coop && plein(0)) ? 'Voir le résultat' : encore ? 'Rejouer →' : 'Joueur suivant →'),
        h('button', { type: 'button', class: 'bouton secondaire bouton-fin-partie', onclick: () => table.coup({ type: 'fin' }) }, '🏁 Fin de partie')));
  }

  function terminer() {
    if (termine) return;
    termine = true;
    const parts = i => themes.reduce((a, t) => a + Math.min(PARTS, camembertDe(i)[t.id] ?? 0), 0);
    const total = themes.length * PARTS;
    if (coop) { fin(joueurs.map(() => parts(0)), { gagne: plein(0), reponses: resultats, detail: `${parts(0)} morceaux sur ${total}` }); return; }
    fin(joueurs.map((_, i) => parts(i)), { reponses: resultats, detail: joueurs.map((j, i) => `${j} : ${parts(i)}/${total}`).join(' · ') });
  }

  table.surCoup(c => {
    if (termine) return;
    if (c.type === 'fin') { terminer(); return; }
    if (etape === 'pions') {
      if (c.type !== 'pion' || pions[c.joueur]) return;
      if (pions.some(p => p && (p.forme === c.forme || p.couleur === c.couleur))) { choisirPions(); return; }   // déjà prise entre-temps
      pions[c.joueur] = { forme: c.forme, couleur: c.couleur };
      if (pions.every(Boolean)) { etape = 'jeu'; dessiner(); } else choisirPions();
      return;
    }
    if (c.tour !== posees) return;
    if (c.type === 'de' && !question) {
      places[qui] = (places[qui] + c.valeur) % CASES;
      const t = couleurCase(places[qui]);
      posees++;
      zone.querySelector('.cadre-plateau-trivial')?.replaceChildren();
      poser(t);
      // le numéro du tour avance avec la question posée : les coups suivants portent ce numéro
      return;
    }
  });
  // Les coups qui suivent une question portent le numéro « posees » (après la question).
  table.surCoup(c => {
    if (termine || etape !== 'jeu' || !question || c.tour !== posees) return;
    if (c.type === 'reponse' && !question.repondue && question.ordre) {
      question.boutons.forEach((b, i) => { b.disabled = true; if (question.ordre[i].bonne) b.classList.add('bonne'); });
      if (!question.ordre[c.i]?.bonne) question.boutons[c.i]?.classList.add('fausse');
      apresReponse(!!question.ordre[c.i]?.bonne);
    } else if (c.type === 'voir' && !question.repondue && !question.vue) {
      question.vue = true;
      vider(question.zoneReponse, h('p', { class: 'reponse-trivial' }, h('strong', {}, 'Réponse : '), question.q.reponse),
        h('p', { class: 'doux petit' }, joueurs.length > 1 ? 'Le groupe décide : la réponse était-elle juste ?' : 'Sois honnête : ta réponse était-elle juste ?'),
        h('div', { class: 'actions-village' },
          h('button', { type: 'button', class: 'bouton principal', onclick: () => table.coup({ type: 'valide', tour: posees, juste: true }) }, '✓ C’était juste'),
          h('button', { type: 'button', class: 'bouton secondaire', onclick: () => table.coup({ type: 'valide', tour: posees, juste: false }) }, '✗ Pas tout à fait')));
    } else if (c.type === 'valide' && !question.repondue && question.vue) {
      apresReponse(c.juste);
    } else if (c.type === 'suite' && question.repondue) {
      question = null;
      if (gagnant !== null || (coop && (plein(0) || posees >= QUESTIONS_COOP))) { terminer(); return; }
      if (!c.encore) { serie = 0; qui = (qui + 1) % joueurs.length; if (qui === 0) tour++; }
      if (!coop && tour > TOURS_MAX) { terminer(); return; }
      dessiner();
    }
  });

  choisirPions();
}
