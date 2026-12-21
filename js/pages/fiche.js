// Idée 245 (18/12/2026) — La FICHE DE SYNTHÈSE d'un cours : #/fiche/<id du cours>.
// Courte, illustrée avec les images du cours : l'essentiel en 3 phrases, ce que je dois savoir faire (avec mes résultats),
// les mots à retenir, des encadrés, un tableau, les erreurs fréquentes, « 📖 Revoir le passage », puis « Je me teste ».
// Débloquée quand l'élève a lu toutes les parties et réussi chaque contrôle (50 % ou plus) : voir cours/fiche-synthese.js.
// Mêmes outils que les cours : versions (Standard, Simplifié, Imagé), 🔊 Écouter, 🖨 Imprimer.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { fichePrete, etatFichePour, ficheAuNiveau, enRiche, minutesDeRelecture, lignesDe } from '../cours/fiche-synthese.js';
import { niveauDe, choisirNiveau, NIVEAUX } from './niveaux-lecture.js';
import { boutonEcouter, arreterLecture, preparerVoix } from '../cours/voix.js';
import { bilanCours } from './calculs.js';
import { elementPicto } from '../pictos/element.js';

// Idée 289 : les rubriques de la fiche ont leur logo dessiné (base de pictogrammes « maison » de l'Atelier).
const logo = (id, classe = 'fiche-logo') => { const e = elementPicto(id, { classe }); e.setAttribute('aria-hidden', 'true'); return e; };
const titre = (id, texte) => h('h2', { class: 'fiche-titre-rubrique' }, logo(id), h('span', {}, texte));

const riche = (balise, attributs, texte) => { const el = h(balise, attributs); el.innerHTML = enRiche(texte); return el; };
// Idée 283 : en Simplifié et en Imagé, une phrase par ligne ; en Imagé, le pictogramme (avec son mot) à gauche de la ligne.
function texteVue(valeur, niveau, balise = 'p') {
  if (niveau === 'standard' || niveau === 'complete') return riche(balise, {}, typeof valeur === 'string' ? valeur : lignesDe(valeur).map(l => l.texte).join(' '));
  return h('div', { class: 'fiche-lignes' }, lignesDe(valeur, niveau).map(l => h('div', { class: 'fiche-ligne voix-phrase' },
    niveau === 'image' ? (l.picto ? h('span', { class: 'fiche-ligne-picto', 'aria-hidden': 'true' }, elementPicto(l.picto), h('small', {}, l.mot ?? '')) : h('span', { class: 'fiche-ligne-picto vide', 'aria-hidden': 'true' })) : null,
    riche('span', { class: 'fiche-ligne-texte' }, l.texte))));
}
const lienPassage = (c, passage) => (passage ? h('a', { class: 'fiche-passage', href: `#/cours/${encodeURIComponent(c.id)}/${encodeURIComponent(passage)}` }, logo('r_revoir', 'fiche-logo petit'), 'Revoir le passage') : null);

// La fiche encore fermée : ce qu'il reste à faire, partie par partie.
function ficheFermee(c, etat) {
  return h('section', { class: 'carte fiche-fermee' },
    h('h1', {}, `🔒 Fiche de synthèse — ${c.titreCourt ?? c.titre}`),
    h('p', {}, 'Elle s’ouvre quand tu as lu toutes les parties du cours et réussi le contrôle de chacune (50 % ou plus).'),
    h('p', { class: 'doux' }, `Tu en es à ${etat.faites} partie${etat.faites > 1 ? 's' : ''} sur ${etat.total}. Il reste :`),
    h('ul', {}, etat.manque.map(m => h('li', {},
      h('a', { href: `#/cours/${encodeURIComponent(c.id)}/${m.n}` }, `Partie ${m.n + 1} — ${m.titre}`),
      h('span', { class: 'doux petit' }, m.raison === 'lire' ? ' : à lire' : m.pct != null ? ` : contrôle à réussir (ton meilleur : ${m.pct} %)` : ' : contrôle à faire')))),
    h('a', { class: 'bouton principal', href: `#/cours/${encodeURIComponent(c.id)}` }, '← Retour au cours'));
}

// « Ce que je dois savoir faire » : les capacités de la fiche, avec le résultat de l'élève (bilan du cours).
function capacites(fiche, bilan) {
  // Une capacité : son code (« 1.1.1 ») ou { code, libelle } ; le libellé du cours passe avant.
  const liste = (fiche.capacites ?? []).map(x => {
    const code = typeof x === 'string' ? x : x?.code;
    const cap = { code, libelle: typeof x === 'string' ? '' : x?.libelle, ...((bilan?.capacites ?? []).find(y => y.code === code) ?? {}) };
    const etat = cap.pct == null ? null : cap.pct >= 50 ? ['ok', '✔ réussi'] : ['revoir', `⚠ à revoir (${cap.pct} %)`];
    return h('li', {}, h('b', {}, code), ` ${cap.libelle ?? cap.titre ?? cap.nom ?? ''}`, etat ? h('span', { class: ['fiche-pastille', etat[0]] }, etat[1]) : null);
  });
  return liste.length ? h('div', { class: 'fiche-bloc' }, titre('r_capacites', 'Ce que je dois savoir faire'), h('ul', {}, liste)) : null;
}

function tableau(c, t) {
  if (!t?.lignes?.length) return null;
  const rouges = new Set(t.interdites ?? []);
  return h('div', { class: 'fiche-bloc large' },
    titre('r_tableau', t.titre ?? 'En un tableau'),
    h('div', { class: 'fiche-tableau-defile' }, h('table', { class: 'fiche-tableau' },
      t.colonnes?.length ? h('thead', {}, h('tr', {}, t.colonnes.map(x => riche('th', {}, x)))) : null,
      h('tbody', {}, t.lignes.map((l, i) => h('tr', { class: rouges.has(i) ? 'interdit' : null }, l.map(x => riche('td', {}, x))))))),
    lienPassage(c, t.passage));
}

// Je me teste : 5 questions du chapitre (les validées d'abord), avec le Duel des jeux, seul.
async function meTester(c, zone) {
  vider(zone, h('p', { class: 'doux' }, 'Préparation des questions…'));
  const [{ questionsDuChapitre }, { jouer }, { nomAffiche }, R] = await Promise.all([import('../jeux/paquet.js'), import('../jeux/duel.js'), import('../pseudo.js'), import('../jeux/ratees.js')]);
  const code = D.codeConnecte();
  // À la fin : noté dans le journal avec les questions ratées → elles entrent dans la boîte mémoire (comme aux jeux).
  const noter = (scores, infos) => {
    if (!code || D.profRegarde()) return;
    const ratees = R.rateesDeLaPartie(infos?.reponses, [code]), reussies = R.reussiesDeLaPartie(infos?.reponses, [code]);
    D.noterAction({ type: 'fiche-test', cours: c.id, score: scores[0], sur: infos?.reponses?.length ?? 0, ...(ratees.length ? { ratees } : {}), ...(reussies.length ? { reussies } : {}) });
  };
  const toutes = (await questionsDuChapitre(c.id)).filter(q => Array.isArray(q.choix) && Number.isInteger(q.bonne));
  const validees = toutes.filter(q => q.statut === 'validee');
  const questions = (validees.length >= 5 ? validees : [...validees, ...toutes.filter(q => q.statut !== 'validee')]);
  if (!questions.length) { vider(zone, h('p', { class: 'doux' }, 'Pas encore de questions pour ce cours.')); return; }
  jouer(zone, { paquet: { questions }, joueurs: [nomAffiche(D.codeConnecte() ?? '') || 'Toi'], parJoueur: 5,
    fin: (scores, infos) => { noter(scores, infos); vider(zone, h('div', { class: 'carte' }, h('p', {}, `Bonnes réponses : ${scores[0]} sur ${Math.min(5, questions.length)}.`),
      h('a', { class: 'bouton secondaire', href: '#/leitner' }, '🧠 Ma boîte mémoire'))); } });
}

export async function afficher(main, [coursId]) {
  arreterLecture();
  const code = D.codeConnecte();
  const c = await D.cours(coursId);
  if (!D.visiblePour(c)) { location.hash = '#/'; return; }
  if (!fichePrete(c)) {
    vider(main, h('section', { class: 'carte' }, h('h1', {}, 'Fiche de synthèse'), h('p', {}, 'La fiche de ce cours n’est pas encore prête.'),
      h('a', { class: 'bouton secondaire', href: `#/cours/${encodeURIComponent(c.id)}` }, '← Retour au cours')));
    return;
  }
  const etat = await etatFichePour(code, c);
  if (!etat.debloquee) { vider(main, ficheFermee(c, etat)); return; }

  await preparerVoix(code).catch(() => null);
  const niveau = await niveauDe(code);
  const f = ficheAuNiveau(c.fiche, niveau);
  const bilan = await bilanCours(code, c).catch(() => null);
  const corps = h('div', { class: 'fiche-corps' });
  const ecouter = boutonEcouter(corps);
  const niveaux = h('div', { class: 'fiche-niveaux', role: 'radiogroup', 'aria-label': 'Version de la fiche' },
    NIVEAUX.filter(n => n.id !== 'complete').map(n => h('button', { type: 'button', role: 'radio', 'aria-checked': String(n.id === niveau || (n.id === 'standard' && niveau === 'complete')),
      class: ['fiche-outil', (n.id === niveau || (n.id === 'standard' && niveau === 'complete')) && 'actif'], onclick: () => { choisirNiveau(code, n.id); afficher(main, [coursId]); } }, `${n.icone} ${n.nom}`)));

  corps.append(...[
    // Règle « essayé 3 fois » (si Anthony la choisit) : les parties à retravailler, en orange, en tête de fiche.
    etat.aRetravailler?.length ? h('div', { class: 'fiche-bloc large fiche-retravailler voix-sauter' },
      h('h2', {}, '🟠 À retravailler'),
      h('p', { class: 'petit' }, 'Tu as débloqué ta fiche, mais ces parties ne sont pas encore réussies (50 % ou plus) :'),
      h('ul', {}, etat.aRetravailler.map(m => h('li', {}, h('a', { href: `#/cours/${encodeURIComponent(c.id)}/${m.n}` }, `Partie ${m.n + 1} — ${m.titre}`), h('span', { class: 'doux petit' }, ` (ton meilleur : ${m.pct} %)`))))) : null,
    f.essentiel?.length ? h('div', { class: 'fiche-bloc large fiche-essentiel' }, titre('r_essentiel', 'L’essentiel'), h('ol', {}, f.essentiel.map(x => (niveau === 'standard' || niveau === 'complete' ? riche('li', {}, x) : h('li', {}, texteVue(x, niveau)))))) : null,
    capacites(f, bilan),
    f.mots?.length ? h('div', { class: 'fiche-bloc' }, titre('r_mots', 'Les mots à retenir'),
      h('div', { class: 'fiche-mots' }, f.mots.map(m => h('div', { class: 'fiche-mot voix-phrase' },
        niveau === 'image' && m.picto ? logo(m.picto, 'fiche-picto') : null,
        h('b', {}, m.mot), niveau === 'standard' || niveau === 'complete' ? riche('span', {}, ` : ${m.definition ?? ''}`) : h('div', { class: 'fiche-mot-def' }, lignesDe(m.definition, niveau).map(l => riche('div', {}, l.texte))))))) : null,
    ...(f.encadres ?? []).map(e => h('div', { class: 'fiche-bloc' },
      titre(e.icone ?? 'r_encadre', e.titre ?? ''),
      h('div', { class: 'fiche-illus' }, e.image ? h('img', { src: e.image, alt: '', loading: 'lazy' }) : null, texteVue(e.texte, niveau)),
      lienPassage(c, e.passage))),
    tableau(c, f.tableau),
    f.erreurs?.length && niveau !== 'standard' && niveau !== 'complete' ? h('div', { class: 'fiche-bloc' }, titre('r_erreurs', 'Les erreurs fréquentes'),
      // Simplifié / Imagé : d'abord ce que je fais (dire en positif), puis ce que je ne fais pas.
      h('div', { class: 'fiche-faire' }, f.erreurs.map(e => h('div', { class: 'fiche-faire-ligne' },
        h('div', { class: 'oui' }, h('b', {}, '✔ Je fais'), texteVue(e.oui, niveau)),
        h('div', { class: 'non' }, h('b', {}, '✘ Je ne fais pas'), texteVue(e.non, niveau)))))) : null,
    f.erreurs?.length && (niveau === 'standard' || niveau === 'complete') ? h('div', { class: 'fiche-bloc' }, titre('r_erreurs', 'Les erreurs fréquentes'),
      h('ul', { class: 'fiche-erreurs' }, f.erreurs.map(e => h('li', { class: 'voix-phrase' }, h('span', { class: 'non', 'aria-label': 'à éviter' }, '✗ '), riche('span', {}, e.non),
        h('span', { class: 'oui', 'aria-label': 'à faire' }, ' → ✔ '), riche('span', {}, e.oui))))) : null,
  ].filter(Boolean));

  const zoneTest = h('div', { class: 'fiche-test' });
  vider(main,
    h('a', { class: 'retour', href: `#/cours/${encodeURIComponent(c.id)}` }, `← ${c.titre}`),
    h('article', { class: ['fiche', `niveau-${niveau}`] },
      h('header', { class: 'fiche-tete' },
        h('div', {}, h('h1', {}, `🌿 Fiche de synthèse — ${c.titreCourt ?? c.titre}`),
          h('p', { class: 'fiche-meta' }, `${c.mp ?? c.module ?? ''} · ⏱ ${minutesDeRelecture(f)} min à relire`,
            etat.professeur ? null : h('span', { class: 'fiche-debloquee' }, '🔓 Débloquée : tu as fini le cours !'))),
        h('div', { class: 'fiche-outils' }, ecouter, niveaux,
          h('button', { type: 'button', class: 'fiche-outil', onclick: () => print() }, '🖨 Imprimer'))),
      corps,
      h('footer', { class: 'fiche-pied' },
        h('div', {}, titre('r_test', 'Je vérifie que j’ai retenu'), h('p', { class: 'doux petit' }, '5 questions rapides ; celles que tu rates iront dans ta boîte mémoire.')),
        h('div', { class: 'fiche-actions' },
          h('button', { type: 'button', class: 'bouton principal', onclick: () => meTester(c, zoneTest) }, 'Je me teste (5 questions)'),
          h('a', { class: 'bouton secondaire', href: `#/cours/${encodeURIComponent(c.id)}` }, '📖 Revoir tout le cours'))),
      zoneTest));
}
