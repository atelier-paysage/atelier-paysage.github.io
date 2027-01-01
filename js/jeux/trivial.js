// Le « Horti’Jardi Poursuit » (d'après le Trivial Poursuit papier d'Anthony), refait le 27/11/2026, puis le 13/12/2026 :
//   - les élèves ont coché de 3 à 6 CHAPITRES : une couleur par chapitre, sur le plateau et dans la rosace ;
//   - chacun choisit son PION (forme et couleur : jamais deux fois la même), rangés par familles (jeux/pions.js) ;
//   - PARTIE CLASSIQUE : on lance le dé (en 3D), le pion avance CASE PAR CASE en sautant ; aux CARREFOURS, le joueur
//     choisit sa direction ; la couleur de la case d'arrivée donne le chapitre ; RACCOURCI ✦ : on traverse le plateau ;
//     RELANCE 🎲 : on relance ; le DÉPART (centre) est le JOKER : on choisit son chapitre (plateau : jeux/hjp-plateau.js) ;
//   - PARTIE ÉCLAIR (sans plateau, 10 à 15 minutes) : le dé donne directement le chapitre (au-delà : joker) ; il faut
//     une bonne réponse par chapitre ;
//   - la ROSACE (jeux/hjp-rosace.js) a 3 morceaux par chapitre (1 en éclair) : bonne réponse = un morceau, et on
//     rejoue (3 fois de suite au plus) ; la première rosace pleine gagne ; sinon on compte les morceaux au bout de 25 tours ;
//   - MINUTEUR : 60 secondes pour répondre (jeux/hjp-minuteur.js) ; le temps dépassé compte comme une erreur ;
//   - MANCHE DE RATTRAPAGE tous les 5 tours : une question rapide (20 s) pour chacun, dans son chapitre le moins
//     rempli ; juste = un morceau tout de suite ;
//   - QUESTION FINALE (partie classique, chacun pour soi) : rosace pleine, on revient au Départ (le pion s'y arrête) ;
//     un adversaire choisit le chapitre (seul : au hasard) ; juste = victoire, sinon on ressort et on revient ;
//   - DEUX NIVEAUX, choisis par chaque élève avec son pion : 🌱 Facile (la bonne réponse et une seule fausse) ou
//     🌳 Expert (toutes les propositions) ;
//   - en coopération : une rosace commune, à remplir en 40 questions au plus (pas de rattrapage).
// Décor (idée 337, 01/01/2027) : plateau des quatre saisons et guirlande de lanternes (jeux/hjp-decor.js), en deux
// ambiances : guinguette d’été (par défaut), ou toute la nuit (bouton 🎨). Sur un téléphone en hauteur, le jeu passe
// d'un écran à l'autre : les joueurs et le dé, puis le plateau, puis la question, puis retour aux joueurs.
// Questions : celles des cours (QCM, corrigés tout seuls) ou des cartes papier (réponse ouverte : on regarde la
// réponse, puis le groupe dit si c'était juste). Sur le même ordinateur ou chacun sur le sien (table de jeu).
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { modeCalme } from '../affichage.js';
import { creerTable } from './table.js';
import { questionsDuChapitre } from './paquet.js';
import { boutonIndice, apresReponse } from './aide-question.js';
import { titreQuestion } from '../contester.js';
import { FORMES, FAMILLES, COULEURS, pionSvg, hexDe } from './pions.js';
import { marquerTour } from './tour-joueur.js';
import { construirePlateau, directions, place, CENTRE, COL, LIG } from './hjp-plateau.js';
import { creerDe } from './hjp-de.js';
import { son } from './sons-jeux.js';
import { rosace } from './hjp-rosace.js';
import { sonHjp, sonsDesClics } from './hjp-sons.js';
import { personnages } from './personnages.js';
import { bouger, fondre, rangerCarte, doux, DUREES } from './hjp-anim.js';
import { TEINTES, DRAPEAU, dessinCase, quatreSaisons, lanternes, signeFil } from './hjp-decor.js';
import { TEMPS_QUESTION, TEMPS_RAPIDE, signalerMinuteur } from './hjp-minuteur.js';

const SERIE_MAX = 3, QUESTIONS_COOP_MOYEN = 40, TOURS_MAX = 25, RATTRAPAGE = 5;
const CLE_THEME = 'site.hjp.theme';
const attendreMs = ms => new Promise(r => setTimeout(r, ms));

function chargerStyle() {
  if (document.querySelector('link[data-hjp]')) return;
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'css/hjp.css'; l.dataset.hjp = '1'; document.head.append(l);
}

export async function jouer(zone, { joueurs, fin, coop = false, chapitres = [], questionsCoop: QUESTIONS_COOP = QUESTIONS_COOP_MOYEN, formule = 'classique', table = creerTable({ joueurs }) }) {
  chargerStyle();
  const eclair = formule === 'eclair', PARTS = eclair ? 1 : 3;
  // ——— Les chapitres et leurs questions ———
  const { themes: cartesPapier } = await D.lireJSON('trivial.json').catch(() => ({ themes: [] }));
  const cours = await D.tousLesCours();
  const themes = [];
  for (const id of chapitres) {
    const papier = id.startsWith('theme:') ? cartesPapier.find(t => `theme:${t.id}` === id) : null;
    const questions = papier ? papier.questions.map(q => ({ question: q.question, nb: q.nb, reponse: q.reponse }))
      : (await questionsDuChapitre(id)).map(q => ({ question: q.question, choix: q.choix, bonne: q.bonne, explication: q.explication,
        pourquoiFaux: q.pourquoiFaux, indice: q.indice, passage: q.passage, chapitre: q.chapitre ?? id, cle: q.cle }));
    const titre = papier ? papier.nom : (cours.find(c => c.id === id)?.titreCourt ?? cours.find(c => c.id === id)?.titre ?? id);
    if (questions.length) themes.push({ id, nom: titre, couleur: TEINTES[themes.length % TEINTES.length], questions: table.melanger(questions), suivante: 0 });
  }
  if (themes.length < 3) { vider(zone, h('p', { class: 'carte doux' }, 'Il faut au moins 3 chapitres qui ont des questions.')); return; }
  const prochaine = t => t.questions[t.suivante++ % t.questions.length];
  const plateau = construirePlateau(themes.length);

  const personnage = personnages(joueurs.length, table.graine, table.avatars);   // le petit jardinier à côté du pseudo (idée 340)
  const pions = joueurs.map(() => null);                        // { forme, couleur }
  const niveaux = joueurs.map(() => null);                      // 'facile' ou 'expert' (choisi avec le pion)
  const finale = !eclair && !coop;                              // la question finale au Départ (règle 2)
  const NIVEAUX = { facile: { icone: '🌱', nom: 'Facile', aide: 'la bonne réponse et une seule fausse' }, expert: { icone: '🌳', nom: 'Expert', aide: 'toutes les propositions' } };
  const places = joueurs.map(() => CENTRE), venants = joueurs.map(() => null);
  const camemberts = coop ? [{}] : joueurs.map(() => ({}));
  const camembertDe = i => camemberts[coop ? 0 : i];
  const parts = i => themes.reduce((a, t) => a + Math.min(PARTS, camembertDe(i)[t.id] ?? 0), 0);
  const plein = i => themes.every(t => (camembertDe(i)[t.id] ?? 0) >= PARTS);
  let qui = 0, serie = 0, posees = 0, tour = 1, gagnant = null, termine = false, questionsIci = 0, depassesIci = 0;
  const resultats = [];   // chaque question posée, qui y a répondu et si c'était juste (questions ratées revues, idée 192)

  // ——— Les coups : la partie est une suite d'attentes (« le dé », « la direction », « la réponse »…) ———
  // Chaque coup porte le numéro « t » de l'attente ; un coup en retard (double clic, autre ordinateur) est ignoré.
  const boite = [];
  let num = 1, reveil = null;
  table.surCoup(c => { if (termine) return; if (c.type === 'fin') { terminer(); return; } boite.push(c); reveil?.(); });
  const jouerCoup = (type, extra = {}) => table.coup({ type, t: num, ...extra });
  function attendre(types, { libre = false, si = () => true } = {}) {
    return new Promise((ok, ko) => {
      const voir = () => {
        if (termine) { reveil = null; ko(new Error('fin')); return; }
        for (let i = 0; i < boite.length; i++) {
          const c = boite[i];
          if (!libre && c.t !== undefined && c.t < num) { boite.splice(i--, 1); continue; }
          if ((libre ? c.t === undefined : c.t === num) && types.includes(c.type) && si(c)) { boite.splice(i, 1); if (!libre) num++; reveil = null; ok(c); return; }
        }
        reveil = voir;
      };
      voir();
    });
  }

  // ——— 1. Le choix des pions (par familles) ———
  async function choisirPions() {
    while (!pions.every(Boolean)) {
      afficherChoixPions();
      const c = await attendre(['pion'], { libre: true, si: c => !pions[c.joueur] });
      if (pions.some(p => p && (p.forme === c.forme || p.couleur === c.couleur))) continue;   // déjà prise entre-temps
      pions[c.joueur] = { forme: c.forme, couleur: c.couleur }; niveaux[c.joueur] = c.niveau === 'facile' ? 'facile' : 'expert';
    }
  }
  const brouillons = {};   // ce que chacun a déjà coché, gardé si un camarade valide son pion entre-temps
  function afficherChoixPions() {
    majChips();
    const prises = pions.filter(Boolean);
    const i = joueurs.map((_, k) => k).find(k => !pions[k] && table.peutJouer(k));
    const legende = h('ul', { class: 'liste-joueurs' }, joueurs.map((j, k) => h('li', { class: 'hjp-attente' }, personnage(k), h('span', { class: 'hjp-rond-pion', html: pions[k] ? pionSvg(pions[k].forme, pions[k].couleur, 20) : '⏳' }), j)));
    if (i === undefined) { vider(zone, sonsDesClics(h('div', { class: ['hjp', `hjp-${themeChoisi()}`] }, entete(), h('section', { class: 'hjp-carte-pions' }, h('h2', {}, 'Les pions'), h('p', { class: 'doux' }, 'On attend que les autres joueurs choisissent leur pion…'), legende)))); return; }
    // Rien de choisi d'avance (Anthony) : l'élève clique lui-même sa forme, sa couleur et son niveau.
    const choix = brouillons[i] ??= { forme: null, couleur: null, niveau: null };
    if (prises.some(p => p.forme === choix.forme)) choix.forme = null;
    if (prises.some(p => p.couleur === choix.couleur)) choix.couleur = null;
    const apercu = h('span', { class: 'hjp-apercu' }), nom = h('strong', {});
    const valider = h('button', { type: 'button', class: 'bouton principal', disabled: true, 'data-sans-clic': '', onclick: () => { sonHjp('pion'); table.coup({ type: 'pion', joueur: i, ...choix }); } }, 'C’est mon pion ✓');
    const boutonsNiveau = Object.entries(NIVEAUX).map(([cle, n]) => h('button', { type: 'button', class: 'hjp-niveau', 'aria-pressed': 'false',
      'data-niveau': cle, onclick: () => { choix.niveau = cle; maj(); } },
      h('b', {}, `${n.icone} ${n.nom}`), h('small', {}, n.aide)));
    const maj = () => {
      const { forme, couleur, niveau } = choix, manque = [!forme && 'la forme', !couleur && 'la couleur', !niveau && 'le niveau'].filter(Boolean);
      apercu.innerHTML = forme ? pionSvg(forme, couleur, 58) : '?'; apercu.style.color = couleur ? hexDe(couleur) : '';
      nom.textContent = manque.length ? `Il te reste à choisir : ${manque.join(', ').replace(/, ([^,]*)$/, ' et $1')}.` : FORMES[forme].nom;
      valider.disabled = manque.length > 0;
      const marquer = (b, oui) => { b.classList.toggle('actif', oui); b.setAttribute('aria-pressed', String(oui)); };
      zone.querySelectorAll('[data-forme]').forEach(b => { marquer(b, b.dataset.forme === forme); b.querySelector('svg').outerHTML = pionSvg(b.dataset.forme, couleur, 38); });
      zone.querySelectorAll('[data-couleur]').forEach(b => marquer(b, b.dataset.couleur === couleur));
      boutonsNiveau.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.niveau === niveau)));
    };
    vider(zone, sonsDesClics(h('div', { class: ['hjp', `hjp-${themeChoisi()}`] }, entete(),
      h('section', { class: 'hjp-carte-pions' },
        h('h2', {}, `${joueurs.length > 1 ? `${joueurs[i]}, choisis` : 'Choisis'} ton pion`),
        h('p', { class: 'doux' }, 'Choisis une forme, une couleur et ton niveau.', h('br'), 'Ce qui est déjà pris par un camarade est grisé.'),
        FAMILLES.map(f => [h('p', { class: 'hjp-famille' }, f.nom), h('div', { class: 'hjp-grille-pions' }, f.formes.map(cle => h('button', { type: 'button', class: 'hjp-bouton-pion', 'data-forme': cle,
          disabled: prises.some(p => p.forme === cle), title: FORMES[cle].nom, 'aria-label': FORMES[cle].nom, onclick: () => { choix.forme = cle; maj(); }, html: `${pionSvg(cle, choix.couleur, 38)}<span>${FORMES[cle].nom}</span>` })))]),
        h('p', { class: 'hjp-famille' }, 'La couleur'),
        h('div', { class: 'hjp-couleurs' }, COULEURS.map(c => h('button', { type: 'button', 'data-couleur': c.id, disabled: prises.some(p => p.couleur === c.id), title: c.nom, 'aria-label': c.nom, style: `--c:${c.hex}`, onclick: () => { choix.couleur = c.id; maj(); } }))),
        h('p', { class: 'hjp-famille' }, 'Ton niveau de questions'),
        h('div', { class: 'hjp-niveaux' }, boutonsNiveau),
        h('div', { class: 'hjp-ligne-apercu' }, apercu, nom, valider),
        legende))));
    maj();
  }

  // ——— 2. L'écran de jeu ———
  const de = creerDe();
  const boutonDe = h('button', { type: 'button', class: 'hjp-bouton-de', onclick: () => jouerCoup('de', { valeur: 1 + Math.floor(Math.random() * 6) }) }, '🎲 Lancer le dé');
  const aQui = h('p', { class: 'hjp-a-qui' }), message = h('p', { class: 'hjp-message', role: 'status' }), messagePlateau = h('p', { class: 'hjp-message-plateau', 'aria-hidden': 'true' });
  const liste = h('div', { class: 'hjp-liste' }), chips = h('div', { class: 'hjp-chapitres' });
  const tourInfo = h('div', { class: 'hjp-tour-entete' }), centreEntete = h('div', { class: 'hjp-centre' }, chips);
  const surPlateau = h('div', { class: 'hjp-plateau', role: 'img', 'aria-label': 'Le plateau de jeu' });
  const carte = h('div', { class: 'hjp-carte', role: 'region', 'aria-label': 'La question' });
  const elPions = [];
  let racine;
  const dire = texte => { message.textContent = texte; messagePlateau.textContent = texte; };
  // Sur un téléphone en hauteur, chaque étape (joueurs, plateau, question) est un écran : on la remet en haut de l'écran.
  const phase = p => {
    if (p === 'question') carte.classList.add('ouverte');
    if (!racine || racine.dataset.phase === p) return;
    racine.dataset.phase = p;
    if (matchMedia('(max-width: 760px)').matches) racine.querySelector('.hjp-table')?.scrollIntoView({ block: 'start', behavior: modeCalme() ? 'auto' : 'smooth' });
  };
  const fermerCarte = () => { rangerCarte(carte); carte.classList.remove('ouverte'); vider(carte); };

  function entete() {
    const boutonTheme = h('button', { type: 'button', class: 'hjp-outil', 'data-sans-clic': '', title: 'Changer l’ambiance : guinguette d’été, ou toute la nuit', 'aria-label': 'Apparence : guinguette d’été, ou toute la nuit',
      onclick: e => { const nouveau = themeChoisi() === 'nuit' ? 'jour' : 'nuit'; localStorage.setItem(CLE_THEME, nouveau); const r = e.target.closest('.hjp'); fondre(r, nouveau === 'nuit', () => { r.classList.remove('hjp-nuit', 'hjp-jour'); r.classList.add(`hjp-${themeChoisi()}`); }); sonHjp(nouveau); } }, '🎨 Apparence');
    // En-tête compact (Anthony, 13/12/2026) : le titre en haut à gauche avec le tour, au milieu « À toi… » et les
    // chapitres, à droite les boutons.
    return h('header', { class: 'hjp-entete' },
      h('div', { class: 'hjp-gauche' }, h('div', { class: 'hjp-logo', role: 'img', 'aria-label': 'Horti’Jardi Poursuit' }), tourInfo),
      centreEntete,
      h('div', { class: 'hjp-outils' }, boutonTheme, h('button', { type: 'button', class: 'hjp-outil hjp-fin', 'data-sans-clic': '', onclick: () => table.coup({ type: 'fin' }) }, '🏁 Fin de partie')));
  }
  function majChips(gagne = null) {
    const cam = camembertDe(qui);
    chips.classList.toggle('change', chips.dataset.qui !== String(qui)); chips.dataset.qui = qui;   // les lampions du joueur suivant s'éclairent doucement
    chips.style.setProperty('--nb', themes.length);
    vider(chips, themes.map((t, k) => h('div', { class: 'hjp-fil', role: 'img', 'aria-label': `${t.nom} : ${cam[t.id] ?? 0} sur ${PARTS}`, title: `${t.nom} : ${cam[t.id] ?? 0}/${PARTS}` },
      h('div', { html: lanternes(k, cam[t.id] ?? 0, PARTS, gagne === t.id) }),
      h('div', { class: 'hjp-fil-nom' }, h('i', { html: signeFil(k) }), h('span', {}, t.nom)))));
  }
  // gagne : { i, id } quand le joueur i vient de gagner un morceau du chapitre id (le pétale se pose, la barre avance).
  function majPanneau(gagne = null) {
    const total = themes.length * PARTS;
    const titre = eclair ? `⚡ Partie éclair · tour ${tour}` : coop ? `Questions ${posees} / ${QUESTIONS_COOP}` : `Tour ${tour} / ${TOURS_MAX}`;
    const avance = coop ? posees / QUESTIONS_COOP : Math.min(1, (tour - 1) / TOURS_MAX);
    const prochainRattrapage = Math.ceil(tour / RATTRAPAGE) * RATTRAPAGE + 1;
    const neuf = i => (gagne && (coop || gagne.i === i) ? gagne.id : null);
    const ligneJoueur = (i, nomAffiche, iconePion) => h('li', { class: ['hjp-joueur', !coop && 'avec-perso', !coop && i === qui && 'actif'] },
      h('span', { class: 'hjp-rosace', html: rosace(themes, camembertDe(i), 46, PARTS, neuf(i)) }),
      coop ? null : personnage(i),
      h('div', {},
        h('div', { class: 'hjp-nom', html: `${iconePion} <span>${echapper(nomAffiche)}</span>${!coop && niveaux[i] ? ` <span class="hjp-niv" title="Niveau ${NIVEAUX[niveaux[i]].nom}">${NIVEAUX[niveaux[i]].icone}</span>` : ''}${!coop && i === qui ? ' <small>← à toi</small>' : ''}` }),
        h('div', { class: 'hjp-avancee' }, `${parts(i)} / ${total} morceau${total > 1 ? 'x' : ''}${eclair || coop ? '' : finale && plein(i) ? ' · ⛳ vers la question finale' : places[i] === CENTRE ? ' · au Départ' : ''}`),
        h('div', { class: 'hjp-barres' }, themes.map(t => h('span', { style: `--c:${t.couleur}` }, h('i', { class: neuf(i) === t.id ? 'neuve' : null, style: `--avant:${1 - 1 / (camembertDe(i)[t.id] || 1)};width:${((camembertDe(i)[t.id] ?? 0) / PARTS) * 100}%` }))))));
    vider(tourInfo,
      h('h2', { class: 'hjp-tour' }, h('span', {}, titre), !coop && !eclair && prochainRattrapage <= TOURS_MAX ? h('span', { class: 'hjp-rattrapage' }, `⚡ rattrapage au tour ${prochainRattrapage}`) : null),
      h('div', { class: 'hjp-tour-barre' }, h('i', { style: `width:${Math.round(avance * 100)}%` })));
    vider(liste,
      h('ul', { class: 'hjp-joueurs' }, coop
        ? [ligneJoueur(0, 'L’équipe', '🤝'), h('li', { class: 'hjp-equipe' }, joueurs.map((j, i) => h('span', { class: 'hjp-equipier' }, personnage(i), h('span', { class: 'hjp-rond-pion', html: pionSvg(pions[i].forme, pions[i].couleur, 18) }), j)))]
        : joueurs.map((j, i) => ligneJoueur(i, j, `<span class="hjp-rond-pion">${pionSvg(pions[i].forme, pions[i].couleur, 20)}</span>`))));
  }
  function construireEcran() {
    // Le plateau : les cases, le grand médaillon du Départ, les pions.
    if (!eclair) {
      surPlateau.innerHTML = quatreSaisons();
      for (const c of plateau.cases.values()) {
        if (c.genre === 'centre') continue;
        const el = h('div', { class: ['hjp-case', `hjp-${c.genre}`], 'data-case': c.id, style: c.chap !== null ? `--c:${themes[c.chap].couleur}` : null }, h('span', { class: 'hjp-rond', html: dessinCase(c) }));
        Object.assign(el.style, place(c.x, c.y));
        surPlateau.append(el);
      }
      const depart = h('div', { class: 'hjp-depart', 'data-case': CENTRE }, h('div', {}, h('span', { html: DRAPEAU }), h('b', {}, 'DÉPART'), h('small', {}, 'joker')));
      Object.assign(depart.style, { left: `${(4.12 / COL) * 100}%`, top: `${(2.12 / LIG) * 100}%`, width: `${(2.76 / COL) * 100}%`, height: `${(2.76 / LIG) * 100}%` });
      surPlateau.append(depart);
      joueurs.forEach((_, i) => { const el = h('div', { class: 'hjp-pion', style: `--pion:${hexDe(pions[i].couleur)}`, html: `<span class="hjp-ombre"></span><span class="hjp-corps"><span class="hjp-socle"></span>${pionSvg(pions[i].forme, pions[i].couleur, 24)}</span>` }); elPions.push(el); surPlateau.append(el); });
      placer();
    }
    const legendeEclair = eclair ? h('div', { class: 'hjp-eclair' }, h('p', { class: 'hjp-eclair-titre' }, '⚡ Partie éclair'),
      h('p', {}, 'Le dé choisit le chapitre. Il faut une bonne réponse dans chaque chapitre.'),
      h('ul', { class: 'hjp-faces' }, [1, 2, 3, 4, 5, 6].map(v => h('li', { style: v <= themes.length ? `--c:${themes[v - 1].couleur}` : null }, h('b', {}, v), v <= themes.length ? themes[v - 1].nom : '🃏 Joker : tu choisis')))) : null;
    racine = h('div', { class: ['hjp', `hjp-${themeChoisi()}`, eclair && 'hjp-sans-plateau'], 'data-phase': 'tableau' },
      entete(),
      h('div', { class: 'hjp-table' },
        h('div', { class: 'hjp-zone-plateau' }, messagePlateau, h('div', { class: 'hjp-cadre' }, eclair ? legendeEclair : surPlateau), carte),
        h('aside', { class: 'hjp-panneau' }, liste,
          h('div', { class: 'hjp-zone-de' }, aQui, de.el, boutonDe, message))));
    vider(zone, sonsDesClics(racine));
    majChips(); majPanneau();
    // Le jeu entier tient dans l'écran : on le place juste sous la barre du site.
    if (!matchMedia('(max-width: 760px)').matches) racine.scrollIntoView({ block: 'start', behavior: modeCalme() ? 'auto' : 'smooth' });
  }

  // ——— Les pions sur le plateau ———
  // Seul sur sa case, un pion est grand et au milieu ; à plusieurs, ils se partagent la case.
  const CASES4 = [[0.06, 0.06], [0.5, 0.06], [0.06, 0.5], [0.5, 0.5]];
  const CASES8 = [[0, 0], [0.33, 0], [0.66, 0], [0, 0.33], [0.66, 0.33], [0, 0.66], [0.33, 0.66], [0.66, 0.66]];
  // Le pion « mobile » avance ('saut' ou 'vol') ; les autres se poussent un peu si la case se remplit.
  function placer(mobile = -1, genre = 'saut') {
    elPions.forEach((el, i) => {
      const ici = joueurs.map((_, k) => k).filter(k => places[k] === places[i]), rang = ici.indexOf(i);
      let taille, x, y;
      if (places[i] === CENTRE) {   // sous le mot « DÉPART », par rangées de quatre
        const ligne = Math.floor(rang / 4), nb = Math.min(4, ici.length - ligne * 4);
        taille = 0.4; x = 5.5 + (rang % 4 - (nb - 1) / 2) * 0.43 - taille / 2; y = 3.62 + ligne * 0.41;
      } else {
        const c = plateau.cases.get(places[i]), d = ici.length === 1 ? [0.18, 0.18] : (ici.length > 4 ? CASES8 : CASES4)[rang % 8];
        taille = ici.length === 1 ? 0.64 : ici.length > 4 ? 0.34 : 0.44; x = c.x + d[0]; y = c.y + d[1];
      }
      bouger(el, () => Object.assign(el.style, { width: `${(taille / COL) * 100}%`, left: `${(x / COL) * 100}%`, top: `${(y / LIG) * 100}%` }), i === mobile ? genre : 'glisse');
      el.classList.toggle('a-toi', i === qui);
    });
  }
  async function sauter(i) {
    placer(i, 'saut');
    if (!doux()) { son('pas'); await attendreMs(60); return; }
    await attendreMs(DUREES.pose); son('pas');   // le son au moment où le pion se pose
    await attendreMs(DUREES.saut - DUREES.pose);
  }
  async function teleporter(i, vers) {
    sonHjp('raccourci');
    places[i] = vers; venants[i] = null; placer(i, 'vol');
    await attendreMs(doux() ? DUREES.vol + 100 : 150);
  }
  // Avancer de v cases, une à une ; à chaque carrefour, le joueur choisit sa direction (pas de demi-tour).
  async function deplacer(i, v) {
    for (let reste = v; reste > 0; reste--) {
      const options = directions(plateau, places[i], venants[i]);
      const vers = options.length === 1 ? options[0] : await choisirDirection(i, options, reste);
      venants[i] = places[i]; places[i] = vers;
      await sauter(i);
      if (vers === CENTRE && finale && plein(i)) break;   // rosace pleine : le pion s'arrête au Départ
    }
    return places[i];
  }
  async function choisirDirection(i, options, reste) {
    const moi = table.peutJouer(i);
    sonHjp('carrefour');
    dire(moi ? `🔀 Carrefour : choisis ta direction (encore ${reste} case${reste > 1 ? 's' : ''}). Clique sur une case qui brille.` : `🔀 ${joueurs[i]} choisit sa direction…`);
    const fleches = options.map(o => {
      const c = plateau.cases.get(o);
      const b = h('button', { type: 'button', class: 'hjp-fleche', disabled: !moi, 'aria-label': 'Aller par ici', onclick: () => jouerCoup('direction', { vers: o }) }, '👉');
      Object.assign(b.style, c.genre === 'centre' ? { left: `${(4.12 / COL) * 100}%`, top: `${(2.12 / LIG) * 100}%`, width: `${(2.76 / COL) * 100}%`, height: `${(2.76 / LIG) * 100}%`, borderRadius: '50%' } : place(c.x, c.y));
      surPlateau.append(b);
      return b;
    });
    try { return (await attendre(['direction'], { si: c => options.includes(c.vers) })).vers; }
    finally { fleches.forEach(b => b.remove()); }
  }

  // ——— 3. Les questions (avec le minuteur) ———
  function bandeau(t, texte) { return h('p', { class: 'hjp-bandeau', style: `--c:${t.couleur}` }, texte ?? t.nom); }
  async function choisirChapitre(titre, choisit = qui) {
    const moi = table.peutJouer(choisit), pourAutre = choisit !== qui;
    phase('question');
    vider(carte, h('div', { class: 'hjp-carte-dedans' }, h('h3', {}, titre),
      h('p', { class: 'doux' }, moi ? (pourAutre ? `${joueurs[choisit]}, choisis le chapitre de la question finale de ${joueurs[qui]} :` : 'Clique sur le chapitre de ta question :') : `${joueurs[choisit]} choisit le chapitre…`),
      h('div', { class: 'hjp-choix-chapitres' }, themes.map(t => h('button', { type: 'button', class: 'hjp-choix-chapitre', style: `--c:${t.couleur}`, disabled: !moi, onclick: () => jouerCoup('chapitre', { id: t.id }) }, t.nom)))));
    const c = await attendre(['chapitre'], { si: c => themes.some(t => t.id === c.id) });
    return themes.find(t => t.id === c.id);
  }
  async function question(t, { temps = TEMPS_QUESTION, rapide = false } = {}) {
    const q = prochaine(t), moi = table.peutJouer(qui);
    posees++; if (moi) questionsIci++;
    phase('question');
    if (rapide !== true) son('carte');   // la carte s'ouvre (au rattrapage, l'annonce et le changement de joueur sonnent déjà)
    let ordre = q.choix ? table.melanger(q.choix.map((texte, i) => ({ texte, i, bonne: i === q.bonne }))) : null;
    // Niveau Facile : la bonne réponse et une seule fausse.
    if (ordre && niveaux[qui] === 'facile' && ordre.length > 2) { const fausse = ordre.find(o => !o.bonne); ordre = ordre.filter(o => o.bonne || o === fausse); }
    const secondes = h('span', { class: 'hjp-secondes' }, `${temps} s`), barre = h('i', {});
    const minuteur = h('div', { class: 'hjp-minuteur', role: 'timer', 'aria-label': `Temps pour répondre : ${temps} secondes` }, h('span', { class: 'hjp-sablier' }, barre), secondes);
    const zoneReponse = h('div', { class: 'hjp-zone-reponse' }), retour = h('div', { class: 'hjp-retour' });
    const boutons = ordre ? ordre.map((o, k) => h('button', { type: 'button', class: 'reponse-duel', disabled: !moi, onclick: () => jouerCoup('reponse', { i: k }) }, o.texte)) : null;
    vider(carte, h('div', { class: 'hjp-carte-dedans' },
      bandeau(t, rapide === 'finale' ? `⛳ Question finale · ${t.nom}` : rapide ? `⚡ Question rapide · ${t.nom}` : null),
      joueurs.length > 1 ? h('p', { class: 'hjp-qui-repond' }, `${coop ? 'Pour l’équipe : ' : ''}${joueurs[qui]} répond`) : null,
      titreQuestion(q, { lieu: 'horti-jardi' }), q.nb ? h('p', { class: 'nb-reponses' }, `${q.nb} réponse${q.nb > 1 ? 's' : ''} attendue${q.nb > 1 ? 's' : ''}`) : null,
      boutons ? boutonIndice(q) : null, minuteur, boutons ? h('div', { class: 'reponses-duel' }, boutons) : zoneReponse, retour));
    if (!ordre) vider(zoneReponse, h('button', { type: 'button', class: 'bouton secondaire', onclick: () => jouerCoup('voir') }, '👀 Voir la réponse'));
    // Le minuteur : la barre se vide ; à zéro, l'ordinateur du joueur envoie « temps dépassé ».
    const debut = Date.now();
    requestAnimationFrame(() => requestAnimationFrame(() => { barre.style.transition = `width ${temps}s linear`; barre.style.width = '0%'; }));
    const horloge = setInterval(() => {
      const r = Math.max(0, temps - Math.floor((Date.now() - debut) / 1000));
      secondes.textContent = `${r} s`; minuteur.classList.toggle('presse', r <= 10);
      if (r === 0) { clearInterval(horloge); if (moi) jouerCoup('temps'); }
    }, 250);
    const arreter = () => { clearInterval(horloge); const w = getComputedStyle(barre).width; barre.style.transition = 'none'; barre.style.width = w; minuteur.classList.add('arrete'); };
    let juste = false, depasse = false, choisi = null;
    try {
      if (ordre) {
        const c = await attendre(['reponse', 'temps']);
        arreter();
        boutons.forEach((b, k) => { b.disabled = true; if (ordre[k].bonne) b.classList.add('bonne'); });
        if (c.type === 'temps') depasse = true;
        else { juste = !!ordre[c.i]?.bonne; choisi = ordre[c.i]?.i ?? null; if (!juste) boutons[c.i]?.classList.add('fausse'); }
      } else {
        const c = await attendre(['voir', 'temps']);
        arreter();
        if (c.type === 'temps') depasse = true;
        vider(zoneReponse, h('p', { class: 'reponse-trivial' }, h('strong', {}, 'Réponse : '), q.reponse));
        if (!depasse) {
          zoneReponse.append(h('p', { class: 'doux petit' }, joueurs.length > 1 ? 'Le groupe décide : la réponse était-elle juste ?' : 'Sois honnête : ta réponse était-elle juste ?'),
            h('div', { class: 'actions-village' },
              h('button', { type: 'button', class: 'bouton principal', 'data-sans-clic': '', onclick: () => jouerCoup('valide', { juste: true }) }, '✓ C’était juste'),
              h('button', { type: 'button', class: 'bouton secondaire', 'data-sans-clic': '', onclick: () => jouerCoup('valide', { juste: false }) }, '✗ Pas tout à fait')));
          juste = !!(await attendre(['valide'])).juste;
        }
      }
    } finally { clearInterval(horloge); }
    if (depasse && moi) depassesIci++;
    if (depasse) sonHjp('temps'); else son(juste ? 'juste' : 'faux');
    if (q.choix) resultats.push({ qui, q, juste });
    return { juste, depasse, q, retour, choisi };
  }
  // Le retour sous la question, puis le bouton pour continuer.
  // r : la réponse (question, choix fait) : explication, pourquoi c'est faux, « Revoir le passage » (idée 240).
  async function continuer(retour, texte, bouton, r) {
    const resultat = bouton === 'Voir le résultat';   // le son de la fin suit tout de suite
    vider(retour, h('p', { class: 'retour-question' }, texte, ...apresReponse(r.q, { choisi: r.choisi ?? null })),
      h('div', { class: 'actions-village' }, h('button', { type: 'button', class: 'bouton principal', 'data-sans-clic': resultat ? '' : null, disabled: !table.peutJouer(qui), onclick: () => jouerCoup('suite') }, bouton)));
    retour.querySelector('.principal')?.focus();
    await attendre(['suite']);
  }
  // Un morceau gagné : une lanterne du chapitre s'allume sur la guirlande de l'en-tête.
  function gagner(i, t) {
    const cam = camembertDe(i), avant = cam[t.id] ?? 0;
    if (avant >= PARTS) return false;
    cam[t.id] = avant + 1;
    majChips(t.id); majPanneau({ i, id: t.id });
    sonHjp(plein(i) ? 'rosace' : 'lampion');
    return true;
  }

  // À qui le tour ? (règle de base de tous les jeux, jeux/tour-joueur.js) : le cadre et l'étiquette prennent la couleur du pion.
  const reperer = () => marquerTour(racine, { joueurs, qui, table, couleurs: pions.map(p => hexDe(p.couleur)), equipe: coop, pastilles: false, badgeDans: centreEntete, nuit: false });

  // ——— 4. Un tour de jeu ———
  async function unTour() {
    phase('tableau'); fermerCarte(); majChips(); majPanneau(); placer();
    reperer();
    const moi = table.peutJouer(qui);
    aQui.textContent = joueurs.length > 1 ? (table.enLigne && !moi ? `${joueurs[qui]} lance le dé…` : `À ${table.enLigne ? 'toi' : joueurs[qui]} de jouer${coop ? ' (pour l’équipe)' : ''}`) : 'À toi de jouer';
    boutonDe.disabled = !moi; boutonDe.hidden = false; de.effacer();
    dire(finale && plein(qui) ? '⛳ Ta rosace est pleine : reviens au Départ pour la question finale !' : serie ? `Bravo ! Tu rejoues (${serie}/${SERIE_MAX}).` : '');
    const c = await attendre(['de'], { si: c => c.valeur >= 1 && c.valeur <= 6 });
    boutonDe.hidden = true;
    await de.lancer(c.valeur);
    let t;
    if (eclair) {
      t = c.valeur <= themes.length ? themes[c.valeur - 1] : await choisirChapitre('🃏 Joker : choisis ton chapitre');
    } else {
      phase('plateau'); dire(`${joueurs.length > 1 ? `${joueurs[qui]} avance` : 'Tu avances'} de ${c.valeur} case${c.valeur > 1 ? 's' : ''}…`);
      const arrivee = plateau.cases.get(await deplacer(qui, c.valeur));
      if (arrivee.genre === 'relance') { sonHjp('relance'); dire('🎲 Case Relance : relance le dé !'); await attendreMs(1300); return; }
      if (arrivee.genre === 'raccourci') {
        dire('✦ Raccourci : tu traverses le plateau !'); await attendreMs(700);
        await teleporter(qui, plateau.enFace(arrivee.id));
        t = themes[plateau.cases.get(places[qui]).chap];
      } else if (arrivee.genre === 'centre' && finale && plein(qui)) {
        await questionFinale(); return;
      } else if (arrivee.genre === 'centre') {
        sonHjp('joker'); dire('⛳ Le Départ, c’est le joker !'); await attendreMs(600);
        t = await choisirChapitre('⛳ Joker : choisis ton chapitre');
      } else { t = themes[arrivee.chap]; dire(`Question : ${t.nom}`); await attendreMs(modeCalme() ? 100 : 700); }
    }
    const r = await question(t);
    const nouveau = r.juste && gagner(qui, t);
    if (r.juste) serie++;
    if (plein(qui) && !coop && !finale) gagnant = qui;
    const pleinNouveau = finale && plein(qui) && nouveau;
    const fini = gagnant !== null || (coop && (plein(0) || posees >= QUESTIONS_COOP));
    const encore = r.juste && serie < SERIE_MAX && !fini;
    await continuer(r.retour,
      r.depasse ? '⏰ Temps écoulé !' : r.juste ? (pleinNouveau ? '🌸 Bravo ! Ta rosace est pleine : reviens au Départ pour la question finale !' : nouveau ? `🌸 Bravo ! Un morceau « ${t.nom} » : ${camembertDe(qui)[t.id]}/${PARTS}.` : `Bravo ! (le chapitre « ${t.nom} » était déjà plein)`) : 'Pas tout à fait… À la prochaine !',
      fini ? 'Voir le résultat' : encore ? 'Rejouer →' : 'Joueur suivant →', r);
    if (fini) { terminer(); return; }
    if (encore) return;
    await joueurSuivant();
  }
  async function joueurSuivant() {
    serie = 0; qui = (qui + 1) % joueurs.length;
    if (qui !== 0) return;
    tour++;
    if (!coop && tour > TOURS_MAX) { terminer(); return; }
    if (!coop && (tour - 1) % RATTRAPAGE === 0) await mancheDeRattrapage();
  }

  // La question finale (règle 2) : un adversaire choisit le chapitre (seul : au hasard). Juste = victoire ; sinon, on
  // ressort du Départ et on y revient à un prochain tour.
  async function questionFinale() {
    sonHjp('joker'); dire('⛳ Question finale !'); await attendreMs(modeCalme() ? 200 : 900);
    const choisit = joueurs.length > 1 ? (qui + 1) % joueurs.length : null;
    const t = choisit === null ? table.melanger([...themes])[0] : await choisirChapitre(`⛳ Question finale de ${joueurs[qui]}`, choisit);
    const r = await question(t, { rapide: 'finale' });
    if (r.juste) gagnant = qui;
    await continuer(r.retour, r.depasse ? '⏰ Temps écoulé ! Ressors et reviens au Départ.' : r.juste ? '🏆 Question finale réussie : tu gagnes la partie !' : 'Pas tout à fait… Ressors du Départ et reviens-y pour une nouvelle question finale.',
      r.juste ? 'Voir le résultat' : 'Joueur suivant →', r);
    if (r.juste) { terminer(); return; }
    await joueurSuivant();
  }

  // Tous les 5 tours : une question rapide pour chacun, dans son chapitre le moins rempli ; juste = un morceau.
  async function mancheDeRattrapage() {
    majPanneau(); phase('question');
    vider(carte, h('div', { class: 'hjp-carte-dedans hjp-annonce' }, h('p', { class: 'hjp-eclair-titre' }, '⚡ Manche de rattrapage'),
      h('p', {}, `Une question rapide pour chacun (${TEMPS_RAPIDE} secondes), dans le chapitre où il a le moins de morceaux. Bonne réponse : un morceau tout de suite !`)));
    sonHjp('rattrapage'); dire('⚡ Manche de rattrapage !');
    await attendreMs(modeCalme() ? 800 : 2600);
    for (let i = 0; i < joueurs.length && !termine; i++) {
      qui = i; majChips(); majPanneau(); reperer();
      const t = [...themes].sort((a, b) => (camembertDe(i)[a.id] ?? 0) - (camembertDe(i)[b.id] ?? 0))[0];
      if ((camembertDe(i)[t.id] ?? 0) >= PARTS) continue;
      const r = await question(t, { temps: TEMPS_RAPIDE, rapide: true });
      const nouveau = r.juste && gagner(i, t);
      if (plein(i) && !finale) gagnant = gagnant ?? i;
      await continuer(r.retour, r.depasse ? '⏰ Temps écoulé !' : r.juste ? (nouveau ? `🌸 Bravo ! Un morceau « ${t.nom} » regagné.` : 'Bravo !') : 'Pas tout à fait…',
        gagnant !== null ? 'Voir le résultat' : i < joueurs.length - 1 ? 'Au suivant →' : 'Reprendre la partie →', r);
      if (gagnant !== null) { terminer(); return; }
    }
    qui = 0;
  }

  function terminer() {
    if (termine) return;
    termine = true;
    reveil?.();
    signalerMinuteur({ questions: questionsIci, depasses: depassesIci }).catch(() => null);
    const total = themes.length * PARTS, minuteur = { questions: questionsIci, tempsDepasses: depassesIci };
    if (coop) { fin(joueurs.map(() => parts(0)), { gagne: plein(0), reponses: resultats, detail: `${parts(0)} morceaux sur ${total}`, ...minuteur }); return; }
    fin(joueurs.map((_, i) => parts(i)), { reponses: resultats, detail: joueurs.map((j, i) => `${j} : ${parts(i)}/${total}`).join(' · '), ...minuteur });
  }

  // ——— La partie ———
  try {
    await choisirPions();
    construireEcran();
    while (!termine) await unTour();
  } catch (e) { if (e?.message !== 'fin') throw e; }
}

// « or » : l'ancien choix sombre (avant le 01/01/2027) donne maintenant « toute la nuit ».
const themeChoisi = () => (['nuit', 'or'].includes(localStorage.getItem(CLE_THEME)) ? 'nuit' : 'jour');
const echapper = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
