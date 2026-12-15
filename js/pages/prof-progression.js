// Espace professeur · « La progression de la classe » (#/prof/progression) — idée 185, demande d'Anthony du 09/12/2026 :
// le tableau de la classe avec des FILTRES : tous les élèves ou une sélection, tous les chapitres ou une sélection
// (chapitres rangés par module), et ce qu'on regarde (exercices faits, réussite, évaluation, forêt).
// Les résultats sont le vrai travail des élèves, lu en ligne (resultats-classe.js, idée 180).
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { bilanCours } from './calculs.js';
import * as J from '../jeu/regles.js';
import { etatCompetence } from './reviser.js';
import { compteRenduProf } from './compte-rendu.js';
import { motsDePasseEleves } from './mots-de-passe-prof.js';
import { preparerTravailClasse } from './resultats-classe.js';
import { blocZoomable } from '../grand-ecran.js';
import { anneauxClasse, barresChapitres, ficheEleve } from './prof-progression-visuels.js';

// Les mots de passe des élèves, montrés après avoir retapé le mot de passe du professeur (en mémoire seulement).
let motsVisibles = null;
addEventListener('hashchange', () => { if (!location.hash.startsWith('#/prof')) motsVisibles = null; });

const MESURES = [['avancement', '📶 Progression'], ['exercices', '✏️ Exercices faits'], ['reussite', '🎯 Réussite'], ['evaluation', '📝 Évaluation'], ['foret', '🌳 Forêt']];
const CLE_FILTRES = 'site.prof.filtres';
const lireFiltres = () => { try { return JSON.parse(localStorage.getItem(CLE_FILTRES)) ?? {}; } catch { return {}; } };
const ecrireFiltres = f => { try { localStorage.setItem(CLE_FILTRES, JSON.stringify(f)); } catch { /* rien */ } };
const heure = d => new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
const majuscule = t => { const s = String(t ?? '').trim(); return s ? s[0].toUpperCase() + s.slice(1) : s; };
export const nomChapitre = c => majuscule(c.titreCourt || c.titre);

// Les chapitres (cours) rangés par module, dans l'ordre du village (MP1, MP2, MP3, MP4, Végétaux, puis les autres).
export async function chapitresParModule(liste) {
  const batiments = (await D.village().catch(() => null))?.batiments ?? [];
  const groupes = batiments.map(b => ({ id: b.id, nom: `${b.code ?? b.id} · ${b.lieu ?? b.titre ?? ''}`, cours: liste.filter(c => c.mp === b.id) }));
  const autres = liste.filter(c => !batiments.some(b => b.id === c.mp));
  if (autres.length) groupes.push({ id: '', nom: 'Sans module', cours: autres });
  return groupes.filter(g => g.cours.length);
}

export async function afficher(main) {
  const classe = await D.classe();
  const travail = await preparerTravailClasse(classe, { attente: () => vider(main, h('h1', {}, '📊 La progression de la classe'), h('p', { class: 'doux', role: 'status' }, '⏳ Lecture du travail des élèves en ligne…')) });
  const classeReelle = (classe.eleves ?? []).some(e => e.espace_prof);
  const tous = await D.tousLesCours();
  const groupes = await chapitresParModule(tous);
  const liste = groupes.flatMap(g => g.cours);          // les chapitres dans l'ordre des modules
  const lignes = await Promise.all(classe.eleves.map(async e => ({
    code: e.code, bilans: new Map(await Promise.all(liste.map(async c => [c.id, await bilanCours(e.code, c)]))),
    feuilles: J.solde(e.code), arbres: J.arbres(e.code).length, sante: J.sante(await J.aFaire(e.code, liste)),
  })));
  const competences = (await Promise.all(liste.map(async cours => { const exercices = (await Promise.all((cours.exercices ?? []).map(D.exercice))).filter(Boolean); return (cours.capacites ?? []).map(cap => ({ cours, cap, exercices })); }))).flat();

  const filtres = { eleves: null, modules: null, cours: null, mesures: ['avancement', 'exercices', 'reussite', 'evaluation'], ...lireFiltres() };
  if (filtres.modules) filtres.modules = filtres.modules.filter(id => groupes.some(g => g.id === id));
  if (!filtres.modules?.length) filtres.modules = null;
  // On oublie ce qui n'existe plus (élève parti, chapitre retiré).
  if (filtres.eleves) filtres.eleves = filtres.eleves.filter(c => classe.eleves.some(e => e.code === c));
  if (filtres.cours) filtres.cours = filtres.cours.filter(id => liste.some(c => c.id === id));
  if (!filtres.eleves?.length) filtres.eleves = null;
  if (!filtres.cours?.length) filtres.cours = null;

  const zoneFiltres = h('section', { class: 'carte filtres-prof' });
  const zoneTableaux = h('div');
  const detail = h('div', { id: 'detail-eleve' });

  const montrer = async code => {
    const actions = D.actionsDe(code).slice().reverse();
    const l = lignes.find(x => x.code === code);
    vider(detail, l ? ficheEleve(l, coursVus(), D.actionsDe(code), nomChapitre) : null, blocZoomable({ class: 'bloc-zoom' }, await compteRenduProf(code)), h('section', { class: 'carte' },
      h('h2', {}, `Journal de ${code}`),
      actions.length ? h('ul', { class: 'journal' }, actions.map(a => h('li', {},
        h('span', { class: 'doux petit' }, new Date(a.date).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })),
        ' ', decrire(a, liste)))) : h('p', { class: 'doux' }, 'Aucune action pour l\'instant.')));
    detail.scrollIntoView({ behavior: 'smooth' });
  };

  // Une puce qu'on allume ou éteint.
  const puce = (texte, allumee, clic, titre = null) => h('button', { type: 'button', class: 'puce-filtre', 'aria-pressed': allumee ? 'true' : 'false', title: titre, onclick: clic }, texte);
  // Tous (null) ou une sélection : cliquer une puce quand « Tous » est allumé ne garde qu'elle.
  const basculer = (cle, valeur) => {
    const actuel = filtres[cle];
    const suivant = actuel == null ? [valeur] : actuel.includes(valeur) ? actuel.filter(v => v !== valeur) : [...actuel, valeur];
    filtres[cle] = suivant.length ? suivant : null;
    rafraichir();
  };

  // Les modules regardés (tous, ou ceux choisis), et leurs chapitres.
  const groupesVus = () => groupes.filter(g => !filtres.modules || filtres.modules.includes(g.id));

  // Les chapitres regardés (modules et chapitres choisis).
  const coursVus = () => groupesVus().flatMap(g => g.cours).filter(c => !filtres.cours || filtres.cours.includes(c.id));

  function dessinerFiltres() {
    const coursChoisis = filtres.cours;
    vider(zoneFiltres,
      h('h2', {}, '🔎 Ce que je regarde'),
      h('div', { class: 'ligne-filtre' }, h('strong', {}, 'Élèves'),
        h('div', { class: 'puces' }, puce('Tous les élèves', !filtres.eleves, () => { filtres.eleves = null; rafraichir(); }),
          classe.eleves.map(e => puce(e.code, !!filtres.eleves?.includes(e.code), () => basculer('eleves', e.code))))),
      h('div', { class: 'ligne-filtre' }, h('strong', {}, 'Modules'),
        h('div', { class: 'puces' }, puce('Tous les modules', !filtres.modules, () => { filtres.modules = null; rafraichir(); }),
          groupes.map(g => puce(g.nom, !!filtres.modules?.includes(g.id), () => basculer('modules', g.id))))),
      h('div', { class: 'ligne-filtre' }, h('strong', {}, 'Chapitres'),
        h('div', {}, h('div', { class: 'puces' }, puce(filtres.modules ? 'Tous les chapitres de ces modules' : 'Tous les chapitres', !coursChoisis, () => { filtres.cours = null; rafraichir(); })),
          groupesVus().map(g => h('div', { class: 'groupe-filtre' },
            h('span', { class: 'nom-groupe-filtre' }, g.nom),
            h('div', { class: 'puces' }, g.cours.map(c => puce(nomChapitre(c), !!coursChoisis?.includes(c.id), () => basculer('cours', c.id)))))))),
      h('div', { class: 'ligne-filtre' }, h('strong', {}, 'À regarder'),
        h('div', { class: 'puces' }, MESURES.map(([cle, texte]) => puce(texte, filtres.mesures.includes(cle), () => {
          filtres.mesures = filtres.mesures.includes(cle) ? filtres.mesures.filter(m => m !== cle) : [...filtres.mesures, cle];
          if (!filtres.mesures.length) filtres.mesures = ['reussite'];
          rafraichir();
        })))));
  }

  function dessinerTableaux() {
    const eleves = classe.eleves.filter(e => !filtres.eleves || filtres.eleves.includes(e.code));
    const dansModules = groupesVus().flatMap(g => g.cours);
    const cours = dansModules.filter(c => !filtres.cours || filtres.cours.includes(c.id));
    const m = cle => filtres.mesures.includes(cle);
    const colonnes = c => (m('avancement') ? 1 : 0) + (m('exercices') ? 1 : 0) + (m('reussite') ? 1 : 0) + (m('evaluation') && c.evaluation ? 1 : 0);
    const coursAffiches = cours.filter(c => colonnes(c) > 0);
    const foret = m('foret');
    const comps = competences.filter(x => cours.includes(x.cours));
    const lignesVues = eleves.map(e => lignes.find(x => x.code === e.code)).filter(Boolean);
    vider(zoneTableaux,
      cours.length && lignesVues.length ? h('div', { class: 'visuels-progression' }, anneauxClasse(lignesVues, cours, montrer), barresChapitres(lignesVues, cours, nomChapitre)) : null,
      blocZoomable({ class: 'bloc-zoom' }, h('h2', {}, `📋 Le tableau (${eleves.length} élève${eleves.length > 1 ? 's' : ''}, ${cours.length} chapitre${cours.length > 1 ? 's' : ''})`),
      !coursAffiches.length && !foret ? h('p', { class: 'doux' }, 'Rien à montrer avec ces choix : allumez « Réussite » ou « Exercices faits ».') :
      h('div', { class: 'defilement' }, h('table', { class: 'tableau-classe' },
        h('thead', {},
          h('tr', {}, h('th', { rowspan: 2 }, 'Code'), motsVisibles ? h('th', { rowspan: 2 }, 'Mot de passe') : null,
            m('avancement') ? h('th', { rowspan: 2, class: 'col-jauge' }, 'Progression générale') : null,
            foret ? h('th', { colspan: 3 }, 'Forêt') : null,
            coursAffiches.map(c => h('th', { colspan: colonnes(c), title: c.titre }, nomChapitre(c)))),
          h('tr', {}, foret ? [h('th', {}, '🍃'), h('th', {}, '🌳'), h('th', {}, 'Santé')] : null,
            coursAffiches.map(c => [m('avancement') ? h('th', {}, 'Progression') : null, m('exercices') ? h('th', {}, 'Exercices') : null, m('reussite') ? h('th', {}, 'Réussite') : null, m('evaluation') && c.evaluation ? h('th', {}, 'Évaluation') : null]))),
        h('tbody', {}, eleves.map(e => {
          const l = lignes.find(x => x.code === e.code);
          return h('tr', {},
            h('th', {}, h('button', { type: 'button', class: 'lien', onclick: () => montrer(l.code) }, l.code),
              travail?.sources[l.code] === 'appareil' ? h('span', { class: 'doux petit', title: 'Espace en ligne pas joignable : seulement ce qui a été fait sur cet ordinateur' }, ' 💻') : null),
            motsVisibles ? h('td', { class: 'mot-de-passe-eleve' }, motsVisibles.get(l.code) ?? '—') : null,
            m('avancement') ? h('td', { class: 'col-jauge' }, jauge(moyenneAvancement(l, coursAffiches.length ? coursAffiches : cours), true)) : null,
            foret ? [h('td', {}, l.feuilles), h('td', {}, l.arbres),
              h('td', { class: l.sante.valeur >= 100 ? 'bien' : l.sante.valeur >= 50 ? 'moyen' : 'faible', title: l.sante.texte }, l.sante.retards ? `${l.sante.retards} retard${l.sante.retards > 1 ? 's' : ''}` : 'OK')] : null,
            coursAffiches.map(c => {
              const b = l.bilans.get(c.id);
              return [m('avancement') ? h('td', {}, jauge(b.avancement)) : null, m('exercices') ? h('td', {}, `${b.faits} / ${b.totalEx}`) : null,
                m('reussite') ? h('td', { class: b.moyenne == null ? '' : b.moyenne >= 80 ? 'bien' : b.moyenne >= 50 ? 'moyen' : 'faible' }, b.moyenne == null ? '—' : `${b.moyenne} %`) : null,
                m('evaluation') && c.evaluation ? h('td', {}, b.evaluation ? `${b.evaluation.note} / ${b.evaluation.total}` : '—') : null];
            }));
        }))))),
      h('p', { class: 'doux petit' }, 'Touchez un code pour voir le compte rendu et tout ce que l\'élève a fait. La progression compte les parties lues, les exercices faits et l\'évaluation rendue.'),
      zoneMotsDePasse(classe, () => afficher(main)),
      blocZoomable({ class: 'bloc-zoom' }, h('h2', {}, '🎓 Les compétences'),
      comps.length ? h('div', { class: 'defilement' }, h('table', { class: 'tableau-classe tableau-competences' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Code'), comps.map(({ cap }) => h('th', { title: cap.libelle }, cap.code)))),
        h('tbody', {}, eleves.map(e => h('tr', {}, h('th', {}, e.code), comps.map(({ cours: co, cap, exercices }) => {
          const s = etatCompetence(e.code, co, cap, exercices);
          return h('td', { class: s.acquis ? 'bien' : s.pct == null ? '' : s.pct >= 50 ? 'moyen' : 'faible', title: `${cap.libelle} · ${s.statut.texte}` }, s.acquis ? '✓' : s.pct == null ? '—' : `${s.pct} %`);
        })))))) : h('p', { class: 'doux' }, 'Pas de compétence du référentiel dans ces chapitres.'),
      comps.length ? h('p', { class: 'doux petit' }, '✓ = acquis (80 % au bilan de révision ou à l\'évaluation). Survolez un code pour lire la compétence.') : null));
  }

  function rafraichir() { ecrireFiltres(filtres); dessinerFiltres(); dessinerTableaux(); }

  vider(main,
    h('a', { class: 'retour', href: '#/prof' }, '← Espace professeur'),
    h('h1', {}, '📊 La progression de la classe'),
    h('p', { class: 'doux' }, classe.nom),
    classeReelle ? etatTravail(classe, travail, () => preparerTravailClasse(classe, { forcer: true }).then(() => afficher(main))) :
      h('p', { class: 'bandeau-maquette' }, 'Classe d\'essai (élèves fictifs) : les résultats viennent seulement de cet ordinateur.'),
    zoneFiltres, zoneTableaux, detail,
    h('div', { class: 'actions-prof' },
      h('button', { class: 'bouton secondaire', type: 'button', onclick: () => {
        const contenu = JSON.stringify({ format: 'atelier-paysage-resultats', version: 1, exporte_le: new Date().toISOString(), classe: classe.nom, journal: D.journal() }, null, 2);
        const a = h('a', { href: URL.createObjectURL(new Blob([contenu], { type: 'application/json' })), download: `resultats-site-${new Date().toISOString().slice(0, 10)}.json` });
        document.body.append(a); a.click(); a.remove();
      } }, '⬇ Exporter les résultats pour l\'Atelier'),
      classeReelle ? null : h('button', { class: 'bouton danger', type: 'button', onclick: () => {
        if (confirm('Effacer tous les essais de la maquette (sur ce navigateur seulement) ?')) { D.effacerJournal(); afficher(main); }
      } }, 'Effacer les essais de la maquette')));
  rafraichir();
}

// Une jauge de progression (0 à 100 %) : vide en gris, puis rouge, orange, vert. grande : la colonne générale.
export function jauge(pct, grande = false) {
  const v = Math.max(0, Math.min(100, Math.round(pct ?? 0)));
  const niveau = v >= 80 ? 'bien' : v >= 40 ? 'moyen' : v > 0 ? 'faible' : 'vide';
  return h('div', { class: ['jg', `jg-${niveau}`, grande && 'jg-grande'], role: 'meter', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(v), title: `${v} % du chapitre` },
    h('span', { class: 'jg-barre', style: `width:${v}%` }), h('span', { class: 'jg-texte' }, `${v} %`));
}
// La progression générale d'un élève : la moyenne de ses chapitres regardés.
export const moyenneAvancement = (l, cours) => (cours.length ? cours.reduce((s, c) => s + (l.bilans.get(c.id)?.avancement ?? 0), 0) / cours.length : 0);

// D'où viennent les résultats affichés : « lus en ligne à 14:05 pour 8 élèves sur 9 », avec « Actualiser ».
export function etatTravail(classe, travail, actualiser) {
  const total = (classe.eleves ?? []).length;
  const bouton = h('button', { type: 'button', class: 'bouton secondaire petit', onclick: actualiser }, '🔄 Actualiser');
  if (!travail || !travail.enLigne) {
    return h('section', { class: 'carte etat-travail' },
      h('p', {}, '⚠️ Le travail en ligne des élèves n\'a pas pu être lu : le tableau montre seulement ce qui a été fait sur cet ordinateur.'),
      h('p', { class: 'doux petit' }, 'Vérifiez le réseau. Si cela continue, fermez l\'espace professeur (en haut) puis rouvrez-le avec votre identifiant et votre mot de passe.'),
      bouton);
  }
  const absents = Object.entries(travail.sources).filter(([, s]) => s !== 'en-ligne').map(([c]) => c);
  return h('section', { class: 'carte etat-travail' },
    h('p', {}, `✅ Le vrai travail des élèves, lu en ligne à ${heure(travail.le)} pour ${travail.enLigne} élève${travail.enLigne > 1 ? 's' : ''} sur ${total}. `, bouton),
    absents.length ? h('p', { class: 'doux petit' }, `💻 Espace en ligne pas joignable pour : ${absents.join(', ')} (seulement ce qui a été fait sur cet ordinateur).`) : null);
}

function decrire(a, liste) {
  const titre = liste.find(c => c.id === a.cours)?.titre ?? a.cours;
  if (a.type === 'lecture') return `a lu la partie ${a.partie + 1} de « ${titre} »`;
  if (a.type === 'exercice') return `exercice « ${a.exercice} » : ${a.score} / ${a.max}`;
  if (a.type === 'evaluation') return `a rendu l'évaluation de « ${titre} » : ${a.note} / ${a.total}`;
  if (a.type === 'plantation') return `a planté ${J.nomDe(a.espece)} (${a.cout} 🍃)`;
  if (a.type === 'retrait') return 'a retiré un élément de sa forêt (feuilles remboursées)';
  if (a.type === 'deplacement') return `a déplacé un élément de sa forêt (case ${a.x + 1}, ${a.y + 1})`;
  if (a.type === 'allee') return `a posé une allée (${a.matiere}, ${a.cout} 🍃)`;
  if (a.type === 'allee-retrait') return 'a retiré une allée';
  if (a.type === 'document-vu') return `a ouvert le document « ${a.document} »`;
  if (a.type === 'document-depose') return `a déposé le document « ${a.document} »`;
  if (a.type === 'bilan') return `bilan de révision ${a.capacite} (« ${titre} ») : ${a.pct} %`;
  if (a.type === 'niveau') return `a choisi la version « ${a.niveau} » des cours`;
  if (a.type === 'partie') return `terrain de pétanque, ${a.jeu} ${a.categorie} : ${a.joueurs[0]} ${a.scores[0]} – ${a.scores[1]} ${a.joueurs[1]}`;
  if (a.type === 'partie-coop') return `terrain de pétanque, en équipe (${a.jeu} ${a.categorie}) avec ${a.joueurs.join(', ')} : ${a.gagne ? 'objectif atteint' : 'objectif manqué'}`;
  if (a.type === 'leitner') return `boîte à réviser : carte ${a.juste ? 'réussie' : 'ratée'} → boîte ${a.boite}`;
  if (a.type === 'leitner-seance') return `séance de révision : ${a.justes} / ${a.cartes}`;
  if (a.type === 'entrainement-evaluation') return `mode évaluation « ${titre} » : ${String(a.note).replace('.', ',')} / ${a.total}`;
  if (a.type === 'programme-revision') return `programme de révision « ${titre} » : ${a.notion} → ${({ sais: 'je sais', pasEncore: 'pas encore', question: 'j’ai une question' })[a.etat]}`;
  if (a.type === 'aide-consigne') return `a demandé de l’aide sur la consigne (${a.exercice ?? '?'}, niveau ${a.niveau})`;
  if (a.type === 'entrainement') return `entraînement au terrain de pétanque (${a.jeu} ${a.categorie}) : ${a.coups != null ? `${a.coups} coups` : `${a.score} bonnes réponses`}`;
  return a.type;
}

// « 🔑 Voir les mots de passe en entier » : on retape le mot de passe du professeur, puis la colonne apparaît.
function zoneMotsDePasse(classe, rafraichir) {
  if (motsVisibles) return h('p', {}, h('button', { type: 'button', class: 'bouton secondaire petit', onclick: () => { motsVisibles = null; rafraichir(); } }, '🙈 Cacher les mots de passe'));
  const champ = h('input', { type: 'password', class: 'champ-mdp-prof', autocomplete: 'current-password', 'aria-label': 'Votre mot de passe de professeur' });
  const erreur = h('span', { class: 'erreur', role: 'alert' });
  const formulaire = h('form', { class: 'formulaire-mdp-prof', hidden: true, onsubmit: async e => {
    e.preventDefault();
    erreur.textContent = '⏳';
    const m = await motsDePasseEleves(classe, champ.value);
    if (!m) { erreur.textContent = 'Mot de passe incorrect.'; champ.select(); return; }
    motsVisibles = m; rafraichir();
  } }, h('label', {}, 'Retapez votre mot de passe : '), champ, h('button', { type: 'submit', class: 'bouton principal petit' }, 'Voir'), ' ', erreur);
  return h('div', { class: 'zone-mdp-prof' },
    h('button', { type: 'button', class: 'bouton secondaire petit', onclick: e => { e.currentTarget.hidden = true; formulaire.hidden = false; champ.focus(); } }, '🔑 Voir les mots de passe des élèves en entier'),
    formulaire);
}
