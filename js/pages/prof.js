// Espace professeur : voir ce que la classe a fait. Depuis le 09/12/2026, les résultats sont lus dans l'espace en ligne
// de chaque élève (resultats-classe.js), et plus seulement sur cet ordinateur.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { bilanCours } from './calculs.js';
import * as J from '../jeu/regles.js';
import { etatCompetence } from './reviser.js';
import { compteRenduProf } from './compte-rendu.js';
import { motsDePasseEleves } from './mots-de-passe-prof.js';
import { sectionPages, sectionEspaceEleve } from './prof-regard.js';
import { chargerTravailClasse } from './resultats-classe.js';

// Les mots de passe des élèves, montrés après avoir retapé le mot de passe du professeur (gardés en mémoire seulement,
// effacés dès qu'on quitte l'espace professeur).
let motsVisibles = null;
// Le vrai travail de la classe, lu en ligne (en mémoire seulement, oublié en quittant l'espace professeur).
let travail = null;
addEventListener('hashchange', () => { if (!location.hash.startsWith('#/prof')) { motsVisibles = null; travail = null; D.montrerJournalClasse(null); } });

const heure = d => new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

export async function afficher(main) {
  const classe = await D.classe();
  const classeReelle = (classe.eleves ?? []).some(e => e.espace_prof);
  if (classeReelle && !travail) {
    vider(main, h('h1', {}, 'Espace professeur'), h('p', { class: 'doux', role: 'status' }, '⏳ Lecture du travail des élèves en ligne…'));
    travail = await chargerTravailClasse(classe).catch(() => null);
  }
  D.montrerJournalClasse(travail?.actions ?? null);
  const liste = await D.tousLesCours();
  const lignes = await Promise.all(classe.eleves.map(async e => ({
    code: e.code, bilans: await Promise.all(liste.map(c => bilanCours(e.code, c))),
    feuilles: J.solde(e.code), arbres: J.arbres(e.code).length, sante: J.sante(await J.aFaire(e.code, liste)),
  })));
  const detail = h('div', { id: 'detail-eleve' });
  // Toutes les compétences des cours, avec les exercices de chaque cours (pour l'état de chaque élève).
  const competences = (await Promise.all(liste.map(async cours => { const exercices = (await Promise.all((cours.exercices ?? []).map(D.exercice))).filter(Boolean); return (cours.capacites ?? []).map(cap => ({ cours, cap, exercices })); }))).flat();

  const montrer = async code => {
    const actions = D.actionsDe(code).slice().reverse();
    vider(detail, await compteRenduProf(code), h('section', { class: 'carte' },
      h('h2', {}, `Journal de ${code}`),
      actions.length ? h('ul', { class: 'journal' }, actions.map(a => h('li', {},
        h('span', { class: 'doux petit' }, new Date(a.date).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })),
        ' ', decrire(a, liste)))) : h('p', { class: 'doux' }, 'Aucune action pour l\'instant.')));
    detail.scrollIntoView({ behavior: 'smooth' });
  };

  vider(main,
    classeReelle ? null : h('p', { class: 'bandeau-maquette' }, 'Classe d\'essai (élèves fictifs) : les résultats viennent seulement de cet ordinateur.'),
    h('h1', {}, 'Espace professeur'),
    h('p', { class: 'doux' }, classe.nom),
    classeReelle ? etatTravail(classe, () => { travail = null; afficher(main); }) : null,
    h('section', { class: 'carte mode-prof' },
      h('h2', {}, '👁 Voir le site comme un élève, tout débloqué'),
      h('p', {}, 'Tous les cours en entier (sans valider les parties), le mode évaluation, tout le village et tous les jeux. Pour vérifier au fur et à mesure ce que voient les élèves.'),
      h('p', { class: 'doux petit' }, 'Vos essais restent sur cet appareil : ils ne vont ni dans l\'Atelier ni dans les résultats de la classe.'),
      h('a', { class: 'bouton principal', href: '#/', onclick: () => D.ouvrirModeProf() }, 'Ouvrir le mode professeur')),
    sectionEspaceEleve(classe, motsVisibles),
    await sectionPages(),
    h('div', { class: 'defilement' }, h('table', { class: 'tableau-classe' },
      h('thead', {},
        h('tr', {}, h('th', { rowspan: 2 }, 'Code'), motsVisibles ? h('th', { rowspan: 2 }, 'Mot de passe') : null, h('th', { colspan: 3 }, 'Forêt'), liste.map(c => h('th', { colspan: c.evaluation ? 3 : 2 }, c.titre))),
        h('tr', {}, h('th', {}, '🍃'), h('th', {}, '🌳'), h('th', {}, 'Santé'), liste.map(c => [h('th', {}, 'Exercices'), h('th', {}, 'Réussite'), c.evaluation ? h('th', {}, 'Évaluation') : null]))),
      h('tbody', {}, lignes.map(l => h('tr', {},
        h('th', {}, h('button', { type: 'button', class: 'lien', onclick: () => montrer(l.code) }, l.code),
          travail?.sources[l.code] === 'appareil' ? h('span', { class: 'doux petit', title: 'Espace en ligne pas joignable : seulement ce qui a été fait sur cet ordinateur' }, ' 💻') : null),
        motsVisibles ? h('td', { class: 'mot-de-passe-eleve' }, motsVisibles.get(l.code) ?? '—') : null,
        h('td', {}, l.feuilles), h('td', {}, l.arbres),
        h('td', { class: l.sante.valeur >= 100 ? 'bien' : l.sante.valeur >= 50 ? 'moyen' : 'faible', title: l.sante.texte }, l.sante.retards ? `${l.sante.retards} retard${l.sante.retards > 1 ? 's' : ''}` : 'OK'),
        liste.map((c, i) => {
          const b = l.bilans[i];
          return [h('td', {}, `${b.faits} / ${b.totalEx}`),
            h('td', { class: b.moyenne == null ? '' : b.moyenne >= 80 ? 'bien' : b.moyenne >= 50 ? 'moyen' : 'faible' }, b.moyenne == null ? '—' : `${b.moyenne} %`),
            c.evaluation ? h('td', {}, b.evaluation ? `${b.evaluation.note} / ${b.evaluation.total}` : '—') : null];
        })))))),
    h('p', { class: 'doux petit' }, 'Touchez un code pour voir tout ce que l\'élève a fait.'),
    zoneMotsDePasse(classe, () => afficher(main)),
    h('h2', {}, 'Les compétences de la classe'),
    h('div', { class: 'defilement' }, h('table', { class: 'tableau-classe tableau-competences' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Code'), competences.map(({ cap }) => h('th', { title: cap.libelle }, cap.code)))),
      h('tbody', {}, classe.eleves.map(e => h('tr', {}, h('th', {}, e.code), competences.map(({ cours, cap, exercices }) => {
        const s = etatCompetence(e.code, cours, cap, exercices);
        return h('td', { class: s.acquis ? 'bien' : s.pct == null ? '' : s.pct >= 50 ? 'moyen' : 'faible', title: `${cap.libelle} · ${s.statut.texte}` }, s.acquis ? '✓' : s.pct == null ? '—' : `${s.pct} %`);
      })))))),
    h('p', { class: 'doux petit' }, '✓ = acquis (80 % au bilan de révision ou à l\'évaluation).'),
    detail,
    h('div', { class: 'actions-prof' },
      h('button', { class: 'bouton secondaire', type: 'button', onclick: () => {
        const contenu = JSON.stringify({ format: 'atelier-paysage-resultats', version: 1, exporte_le: new Date().toISOString(), classe: classe.nom, journal: D.journal() }, null, 2);
        const a = h('a', { href: URL.createObjectURL(new Blob([contenu], { type: 'application/json' })), download: `resultats-site-${new Date().toISOString().slice(0, 10)}.json` });
        document.body.append(a); a.click(); a.remove();
      } }, '⬇ Exporter les résultats pour l\'Atelier'),
      h('a', { class: 'bouton principal', href: '#/proposer' }, '📖 Vérifier un cours et ses exercices'),
      h('a', { class: 'bouton secondaire', href: '#/stop-verifie' }, '🛑 Questions « Stop, vérifie ! » à valider'),
      h('a', { class: 'bouton secondaire', href: '#/creer' }, 'Créer un exercice'),
      classeReelle ? null : h('button', { class: 'bouton danger', type: 'button', onclick: () => {
        if (confirm('Effacer tous les essais de la maquette (sur ce navigateur seulement) ?')) { D.effacerJournal(); afficher(main); }
      } }, 'Effacer les essais de la maquette')));
}

// D'où viennent les résultats affichés : « lus en ligne à 14:05 pour 8 élèves sur 9 », avec « Actualiser ».
function etatTravail(classe, actualiser) {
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
