// Espace professeur, en TUILES DE COULEUR (idée 219, demande d'Anthony du 15/12/2026 : « des tuiles de couleur, avec
// une icône, le titre et une description ; en cliquant dessus, des pages dédiées pour continuer »).
// L'accueil ne montre plus que de grandes tuiles ; chacune ouvre sa page (#/prof/<page>) ou une page déjà existante.
// Avant (idée 183, 09/12/2026) : tout l'espace était sur une seule page, rangé en sections.
// Les résultats sont le vrai travail des élèves, lu en ligne (resultats-classe.js, idée 180).
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { sectionEspaceEleve } from './prof-regard.js';
import { OUTILS } from './outils.js';
import { PAGES_EN_ATTENTE, surCetOrdinateur } from '../en-attente.js';
import { nomChapitre } from './prof-progression.js';
import { preparerTravailClasse } from './resultats-classe.js';
import { sectionPresenter } from './demo-presenter.js';
import * as Dispo from './prof-disposition.js';

// Une tuile. eleve: true → la page s'ouvre dans le mode professeur (tout débloqué, en consultation).
// couleur : une des couleurs de l'accueil (vert, terre, ciel, soleil, violet, sarcelle, rose, ardoise, brique).
const tuile = ({ href, icone, titre, detail = '', eleve = false, pastille = null, couleur = null }) =>
  h('a', { class: ['tuile-prof', couleur && `tuile-couleur couleur-${couleur}`], href, onclick: eleve ? () => D.ouvrirModeProf() : null },
    h('span', { class: 'icone', 'aria-hidden': 'true' }, icone), h('strong', {}, titre), detail ? h('span', { class: 'doux petit' }, detail) : null,
    pastille ? h('span', { class: 'pastille-outil' }, pastille) : null);
const ICONES = { entreprise: '🏢', atelier: '🔧', chantier: '🚧', hangar: '🏚️', serre: '🌿', petanque: '🎯', secretariat: '📁' };

// Les pages dédiées : l'accueil les montre en tuiles, dans cet ordre. (Une tuile sans « page » mène à une page existante.)
const RUBRIQUES = [
  { page: 'voir', couleur: 'vert', icone: '👁', titre: 'Voir le site', detail: 'Le site tout débloqué, ou l’espace d’un élève tel qu’il le voit' },
  { page: 'modules', couleur: 'terre', icone: '🏡', titre: 'Mes cours', detail: 'Les modules du village et leurs cours : les vérifier et les modifier' },
  { id: 'progression', href: '#/prof/progression', couleur: 'ciel', icone: '📊', titre: 'La progression de la classe', detail: 'Le tableau des résultats, filtré par élève et par chapitre' },
  { page: 'jeux-questions', couleur: 'violet', icone: '🎲', titre: 'Les jeux et leurs questions', detail: 'Qui a joué, les questions des jeux et les « Stop, vérifie ! »', questions: true },
  { page: 'reviser', couleur: 'sarcelle', icone: '🧠', titre: 'Réviser et progresser', detail: 'Les pages de révision des élèves : progression, boîte à réviser, badges' },
  { page: 'outils', couleur: 'soleil', icone: '🧰', titre: 'La boîte à outils', detail: 'Les outils des élèves : plante du jour, calendrier, calculs…' },
  { id: 'creer', href: '#/creer', couleur: 'rose', icone: '✍️', titre: 'Créer un exercice', detail: 'Un nouvel exercice pour un cours' },
  { id: 'demandes', href: '#/demandes', couleur: 'ardoise', icone: '⛈️', titre: 'Documents demandés', detail: 'La tempête sur le village : les documents à rendre' },
  { page: 'presenter', couleur: 'brique', icone: '🧭', titre: 'Présenter le site', detail: 'La démonstration pour des collègues, un inspecteur, des formateurs' },
  // Idée 235 (17/12/2026) : MA formation (CAPPEI…), protégée par le compte Firebase d'Anthony (pages/ma-formation.js).
  { id: 'formation', href: '#/prof/formation', couleur: 'encre', icone: '🎓', titre: 'Ma formation', detail: 'Réviser ma formation : révision du jour, exercices, chercheurs, fiches, planning' },
];
for (const r of RUBRIQUES) r.id ??= r.page;
const rubrique = page => RUBRIQUES.find(r => r.page === page);

export async function afficher(main, [sousPage, id, ...suite] = []) {
  if (sousPage === 'formation') return (await import('./ma-formation.js')).afficher(main, [id, ...suite]);   // idée 235 : sans lire la classe
  if (sousPage === 'progression') return (await import('./prof-progression.js')).afficher(main);
  if (sousPage === 'module') return afficherModule(main, id);
  if (sousPage === 'questions') return (await import('./prof-questions.js')).afficher(main);
  if (sousPage === 'jeux') return (await import('./prof-jeux.js')).afficher(main);   // idée 191 (séance « terrain de pétanque »)
  const classe = await D.classe();
  preparerTravailClasse(classe).catch(() => null);   // le vrai travail se lit pendant qu'on regarde l'accueil
  if (sousPage && PAGES[sousPage]) return PAGES[sousPage](main, classe);

  afficherAccueil(main, classe);
}

// L'accueil : les tuiles rangées selon la disposition choisie (idée 220), avec le bouton « Organiser ».
function afficherAccueil(main, classe, organiser = false) {
  const ids = RUBRIQUES.map(r => r.id);
  let d = Dispo.lireDisposition(ids);
  const changer = nouvelle => { d = nouvelle; Dispo.garderDisposition(d); dessiner(); };
  const zone = h('div', { class: ['disposition-prof', organiser && 'en-organisation'] });
  const fleche = (texte, aide, actif, faire) => h('button', { type: 'button', class: 'fleche-dispo', title: aide, 'aria-label': aide, disabled: !actif, onclick: e => { e.preventDefault(); e.stopPropagation(); faire(); } }, texte);

  const tuileRangee = (r, i, j, ligne) => {
    const t = tuile({ href: r.href ?? `#/prof/${r.page}`, icone: r.icone, titre: r.titre, detail: r.detail, couleur: r.couleur });
    if (r.questions) t.append(pastilleQuestions());
    if (!organiser) return t;
    t.onclick = e => e.preventDefault();   // en organisation, un clic ne quitte pas la page
    t.append(h('div', { class: 'barre-dispo', role: 'group', 'aria-label': `Déplacer « ${r.titre} »` },
      fleche('↑', 'Monter', i > 0, () => changer(Dispo.versHautBas(d, r.id, -1))),
      fleche('←', 'Vers la gauche', j > 0, () => changer(Dispo.versCote(d, r.id, -1))),
      fleche('→', 'Vers la droite', j < ligne.length - 1, () => changer(Dispo.versCote(d, r.id, 1))),
      fleche('↓', 'Descendre', i < d.length - 1 || ligne.length > 1, () => changer(Dispo.versHautBas(d, r.id, 1))),
      fleche('↵', 'À la ligne : cette tuile et les suivantes passent sur une nouvelle ligne', j > 0, () => changer(Dispo.aLaLigne(d, r.id)))));
    return t;
  };

  const titreRange = (e, i) => {
    if (!organiser) return h('h2', { class: 'titre-groupe' }, e.titre);
    return h('div', { class: 'titre-groupe en-modif' },
      h('input', { type: 'text', value: e.titre, 'aria-label': 'Titre de la section', onchange: ev => changer(Dispo.renommerTitre(d, i, ev.target.value.trim() || 'Sans titre')) }),
      fleche('↑', 'Monter le titre', i > 0, () => changer(Dispo.deplacerTitre(d, i, -1))),
      fleche('↓', 'Descendre le titre', i < d.length - 1, () => changer(Dispo.deplacerTitre(d, i, 1))),
      fleche('🗑', 'Retirer ce titre', true, () => changer(Dispo.retirerTitre(d, i))));
  };

  const dessiner = () => vider(zone, d.map((e, i) => (e.tuiles
    ? h('div', { class: 'tuiles-prof tuiles-accueil ligne-dispo' }, e.tuiles.map((id, j) => tuileRangee(RUBRIQUES.find(r => r.id === id), i, j, e.tuiles)))
    : titreRange(e, i))));

  const boutons = organiser
    ? h('div', { class: 'boutons-dispo' },
      h('button', { type: 'button', class: 'bouton', onclick: () => changer(Dispo.ajouterTitre(d)) }, '➕ Ajouter un titre'),
      h('button', { type: 'button', class: 'bouton secondaire', onclick: () => { if (confirm('Remettre les tuiles et les titres comme à l’origine ?')) { Dispo.oublierDisposition(); d = Dispo.lireDisposition(ids); dessiner(); } } }, '↺ Disposition d’origine'),
      h('button', { type: 'button', class: 'bouton principal', onclick: () => afficherAccueil(main, classe, false) }, '✅ Terminé'))
    : h('div', { class: 'boutons-dispo' }, h('button', { type: 'button', class: 'bouton secondaire', onclick: () => afficherAccueil(main, classe, true) }, '🧩 Organiser'));

  vider(main, h('div', { class: 'accueil-prof' },
    h('div', { class: 'entete-accueil-prof' }, h('div', {}, h('h1', {}, 'Espace professeur'), h('p', { class: 'doux' }, classe.nom)), boutons),
    organiser ? h('p', { class: 'carte aide-dispo' }, 'Déplacez chaque tuile avec ses flèches : ↑ ↓ pour changer de ligne (en traversant les titres), ← → dans la ligne, ↵ pour passer à la ligne. Une ligne peut garder 1 ou 2 tuiles. Cliquez sur un titre pour le renommer. La disposition est gardée sur cet ordinateur.') : null,
    zone));
  dessiner();
}

// Le haut d'une page dédiée : retour, titre et couleur de sa tuile.
const pageDediee = (r, ...contenu) => h('div', { class: ['accueil-prof', 'page-prof', `couleur-${r.couleur}`] },
  h('a', { class: 'retour', href: '#/prof' }, '← Espace professeur'),
  h('h1', { class: 'titre-page-prof' }, h('span', { 'aria-hidden': 'true' }, r.icone), ' ', r.titre),
  h('p', { class: 'doux' }, r.detail), ...contenu);

const PAGES = {
  voir: (main, classe) => vider(main, pageDediee(rubrique('voir'), h('div', { class: 'deux-tuiles' },
    h('section', { class: 'carte mode-prof' },
      h('h2', {}, '🔓 Le site tout débloqué'),
      h('p', {}, 'Tous les cours en entier, le mode évaluation, tout le village et tous les jeux, pour vérifier ce que voient les élèves.'),
      h('p', { class: 'doux petit' }, 'Vos essais restent sur cet appareil : ils ne vont ni dans l\'Atelier ni dans les résultats de la classe.'),
      h('a', { class: 'bouton principal', href: '#/', onclick: () => D.ouvrirModeProf() }, 'Ouvrir le mode professeur')),
    sectionEspaceEleve(classe, null)))),

  modules: async main => {
    const village = await D.village().catch(() => ({ batiments: [] }));
    const cours = await D.tousLesCours().catch(() => []);
    vider(main, pageDediee(rubrique('modules'),
      h('p', { class: 'doux petit' }, 'Choisissez un module : ses cours apparaissent en tuiles. Ouvrez un cours pour le vérifier et le modifier.'),
      h('div', { class: 'tuiles-prof' }, (village.batiments ?? []).map(b => {
        const n = cours.filter(c => c.mp === b.id).length;
        const base = { icone: ICONES[b.style] ?? '🏠', titre: `${b.code ?? b.id} · ${b.lieu ?? ''}`, detail: b.titre ?? '' };
        if (b.lien) return tuile({ ...base, href: b.lien, eleve: true });
        if (b.documents) return tuile({ ...base, href: `#/batiment/${b.id}`, eleve: true });
        return tuile({ ...base, href: `#/prof/module/${encodeURIComponent(b.id)}`, pastille: n ? `${n} cours` : 'Pas encore de cours' });
      })),
      h('p', {}, h('a', { href: '#/proposer' }, '📖 Tous les cours, en liste'))));
  },

  'jeux-questions': main => {
    const q = tuile({ href: '#/prof/questions', icone: '🎲', titre: 'Questions des jeux', detail: 'Les vérifier, et voir s\'il y en a assez pour chaque jeu' });
    q.append(pastilleQuestions());
    vider(main, pageDediee(rubrique('jeux-questions'), h('div', { class: 'tuiles-prof' },
      tuile({ href: '#/prof/jeux', icone: '🎯', titre: 'Les jeux de la classe', detail: 'Qui a joué, à quoi, et les questions souvent ratées' }),
      q,
      tuile({ href: '#/stop-verifie', icone: '🛑', titre: 'Questions « Stop, vérifie ! »', detail: 'À garder ou à retirer' }),
      tuile({ href: '#/petanque', icone: '🏟️', titre: 'Le terrain de pétanque', detail: 'Les jeux comme les élèves les voient', eleve: true }))));
  },

  reviser: main => vider(main, pageDediee(rubrique('reviser'),
    h('p', { class: 'doux petit' }, 'Les pages des élèves, ouvertes dans le mode professeur.'),
    h('div', { class: 'tuiles-prof' },
      tuile({ href: '#/progression', icone: '📈', titre: 'Ma progression', detail: 'Ce que voit l\'élève de son avancée', eleve: true }),
      tuile({ href: '#/reviser', icone: '🧠', titre: 'Réviser', detail: 'Les compétences à revoir', eleve: true }),
      tuile({ href: '#/leitner', icone: '🗃️', titre: 'Ma boîte à réviser', detail: 'Les cartes à revoir chaque jour', eleve: true }),
      tuile({ href: '#/badges', icone: '🏅', titre: 'Ma vitrine de badges', detail: 'Les badges gagnés', eleve: true })))),

  outils: main => {
    const outils = OUTILS.filter(([page]) => !PAGES_EN_ATTENTE.has(page) || surCetOrdinateur());
    vider(main, pageDediee(rubrique('outils'),
      h('p', { class: 'doux petit' }, 'Les outils des élèves, ouverts dans le mode professeur.'),
      h('div', { class: 'tuiles-prof' }, outils.map(([page, icone, nom, detail]) => tuile({ href: `#/${page}`, icone, titre: nom, detail, eleve: true,
        pastille: PAGES_EN_ATTENTE.has(page) ? 'Pas en ligne' : null })))));
  },

  presenter: (main, classe) => {   // idée 218 (son titre est déjà celui de la page)
    const s = sectionPresenter(classe);
    s.querySelector(':scope > h2')?.remove();
    vider(main, pageDediee(rubrique('presenter'), s));
  },
};

// « Questions des jeux » (idée 214) : la pastille dit tout de suite s'il manque des cartes (comptées après l'affichage).
function pastilleQuestions() {
  const pastille = h('span', { class: 'pastille-outil', role: 'status' }, '⏳ comptage…');
  import('./prof-questions.js').then(async m => {
    const n = m.chapitresIncomplets(await m.etatQuestions());
    pastille.textContent = n ? `⚠️ ${n} chapitre${n > 1 ? 's' : ''} à compléter` : '✅ assez pour tous les jeux';
    pastille.classList.toggle('alerte', !!n);
  }).catch(() => { pastille.remove(); });
  return pastille;
}

// Les cours d'un module, en tuiles (on y arrive par « Mes cours »).
async function afficherModule(main, id) {
  const village = await D.village().catch(() => ({ batiments: [] }));
  const b = (village.batiments ?? []).find(x => x.id === id);
  if (!b) { location.hash = '#/prof/modules'; return; }
  const cours = (await D.tousLesCours()).filter(c => c.mp === b.id);
  vider(main, h('div', { class: 'accueil-prof page-prof couleur-terre' },
    h('a', { class: 'retour', href: '#/prof/modules' }, '← Mes cours'),
    h('h1', { class: 'titre-page-prof' }, `${ICONES[b.style] ?? '🏠'} ${b.code ?? b.id} · ${b.lieu ?? ''}`),
    h('p', { class: 'doux' }, b.titre ?? ''),
    cours.length ? h('div', { class: 'tuiles-prof' }, cours.map(c => h('div', { class: 'tuile-prof tuile-cours' },
      h('span', { class: 'icone', 'aria-hidden': 'true' }, '📘'),
      h('strong', {}, nomChapitre(c)),
      c.duree ? h('span', { class: 'doux petit' }, c.duree) : null,
      h('div', { class: 'actions-tuile' },
        h('a', { class: 'bouton principal petit', href: `#/proposer/${encodeURIComponent(c.id)}` }, '✏️ Vérifier et modifier'),
        h('a', { class: 'bouton secondaire petit', href: `#/cours/${encodeURIComponent(c.id)}`, onclick: () => D.ouvrirModeProf() }, '👁 Comme un élève')))))
      : h('p', { class: 'doux' }, 'Pas encore de cours en ligne dans ce module.'),
    h('p', {}, h('a', { href: `#/batiment/${encodeURIComponent(b.id)}`, onclick: () => D.ouvrirModeProf() }, '🏠 Voir le bâtiment comme un élève'))));
}
