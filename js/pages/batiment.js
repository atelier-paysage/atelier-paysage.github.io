// L'intérieur d'un bâtiment : ses documents (secrétariat, ou documents publiés dans un module) puis ses cours.
// Seuls les documents et cours visibles par l'élève connecté sont montrés (idée 114).
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { dessinerBatiment } from '../jeu/batiments.js';
import { bilanCours } from './calculs.js';
import { annoncer } from '../jeu/annonce.js';
import { bordures } from '../jeu/bordures.js';
import { deposerDocument } from '../depot-document.js';
import { rangerParParties, dansPartieCachee } from './parties-documents.js';
import { boutonEcouter, arreterLecture } from '../cours/voix.js';

// La zone « Déposer mon document » sous un document à rendre (idée 179).
function zoneDepot(doc, code, rafraichir) {
  const deja = D.depotsDe(code, doc.titre)[0];
  const etat = h('p', { class: 'etat-depot petit', role: 'status' },
    deja ? `✓ Déposé le ${new Date(deja.date).toLocaleDateString('fr-FR')} à ${new Date(deja.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}${deja.nom ? ` (${deja.nom})` : ''}. C'est envoyé à ton professeur.` : '');
  const barre = h('progress', { max: 1, value: 0, hidden: true });
  const choisir = h('input', { type: 'file', accept: 'image/*,application/pdf,.pdf,.docx,.odt', hidden: true, 'aria-label': `Déposer : ${doc.titre}` });
  const bouton = h('button', { type: 'button', class: ['bouton', deja ? 'secondaire' : 'principal'], onclick: () => choisir.click() },
    deja ? '📤 Déposer une autre page ou version' : '📤 Déposer mon document');
  choisir.addEventListener('change', async () => {
    const fichier = choisir.files?.[0];
    if (!fichier) return;
    bouton.disabled = true; barre.hidden = false; barre.value = 0; etat.textContent = 'Envoi en cours… ne ferme pas la page.';
    try {
      await deposerDocument({ document: doc.titre, fichier, avancer: f => { barre.value = f; } });
      etat.textContent = 'Merci ! Ton document est envoyé à ton professeur. ✅';
      if (!D.demandesEnAttente(code).length) annoncer('Merci ! La tempête se calme ☀️');
      setTimeout(rafraichir, 1500);
    } catch (e) { etat.textContent = e.message; bouton.disabled = false; barre.hidden = true; }
    choisir.value = '';
  });
  return h('div', { class: 'zone-depot' },
    h('p', { class: 'doux petit' }, 'À rendre : prends-le en photo (une photo par page) ou envoie le PDF.'),
    h('div', { class: 'ligne-depot' }, bouton, choisir), barre, etat);
}

// Les documents rangés dans les parties créées par le professeur (09/12/2026) : un cadre par partie, avec son titre,
// son icône et sa couleur ; un sommaire quand il y a au moins 3 parties. « Onglets » si le bâtiment le demande.
function partiesDocuments(b, docs, ligneDe, demandes) {
  const groupes = rangerParParties(b, docs);
  if (!b.parties?.length) return h('div', { class: 'liste-documents' }, (groupes[0]?.documents ?? []).map(ligneDe));
  const aDemande = g => g.documents.some(d => demandes.some(x => x.document === d.titre));
  const nb = n => `${n} document${n > 1 ? 's' : ''}`;
  const cadre = g => h('details', { class: ['partie-documents', `teinte-${g.teinte}`], id: `partie-${g.id}`, open: true },
    h('summary', {},
      h('span', { class: 'icone-partie', 'aria-hidden': 'true' }, g.icone),
      h('span', { class: 'titre-partie' }, h('strong', { class: 'voix-phrase' }, g.titre), g.detail ? h('span', { class: 'petit voix-phrase' }, g.detail) : null),
      aDemande(g) ? h('span', { class: 'pastille-partie demande voix-sauter', title: 'Un document est demandé' }, '⛈️') : null,
      h('span', { class: 'pastille-partie voix-sauter' }, nb(g.documents.length))),
    h('div', { class: 'liste-documents' }, g.documents.map(ligneDe)));
  if (b.affichageParties === 'onglets' && groupes.length > 1) {
    let choisi = (groupes.find(aDemande) ?? groupes[0]).id;
    const zone = h('div', { class: 'zone-onglet' });
    const barre = h('div', { class: 'onglets-parties', role: 'tablist' });
    const montrer = () => {
      vider(barre, groupes.map(g => h('button', { type: 'button', role: 'tab', class: ['onglet-partie', `teinte-${g.teinte}`], 'aria-selected': String(g.id === choisi), onclick: () => { choisi = g.id; montrer(); } },
        h('span', { 'aria-hidden': 'true' }, g.icone), ` ${g.titre} `, h('span', { class: 'nb' }, g.documents.length), aDemande(g) ? ' ⛈️' : '')));
      vider(zone, cadre(groupes.find(g => g.id === choisi)));
    };
    montrer();
    return h('div', { class: 'parties-onglets' }, barre, zone);
  }
  return h('div', { class: 'parties-documents' },
    groupes.length >= 3 ? h('nav', { class: 'sommaire-parties', 'aria-label': 'Les parties' }, groupes.map(g =>
      h('a', { href: `#partie-${g.id}`, class: `teinte-${g.teinte}`, onclick: e => { e.preventDefault(); document.getElementById(`partie-${g.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); } },
        h('span', { 'aria-hidden': 'true' }, g.icone), ` ${g.titre}`))) : null,
    groupes.map(cadre));
}

export async function afficher(main, [id]) {
  const village = await D.village();
  const b = village.batiments.find(x => x.id === id);
  if (!b) { location.hash = '#/'; return; }
  const dessin = dessinerBatiment(b.style, 0, 0);
  const illustration = h('div', { class: 'illustration-batiment', html: `<svg viewBox="-110 -${dessin.hauteur + 30} 220 ${dessin.hauteur + 110}" aria-hidden="true">${dessin.svg}</svg>` });

  let sectionDocs = null, sectionCours = null;
  const documents = (b.documents ?? []).filter(doc => D.visiblePour(doc) && !dansPartieCachee(b, doc));
  if (documents.length || (b.documents && !b.documents.length)) {
    // Un document demandé par le professeur est mis en avant ; l'ouvrir le marque « lu » et calme la tempête.
    const code = D.codeConnecte();
    const demandes = D.demandesEnAttente(code);
    const ouvrir = doc => {
      D.consulterDocument(doc.titre);
      if (doc.fichier) window.open(`contenu/documents/${doc.fichier}`, '_blank', 'noopener');
      afficher(main, [id]);
      if (!D.demandesEnAttente(code).length) annoncer('Merci ! La tempête se calme ☀️');
    };
    const docs = [...documents].sort((x, y) => demandes.some(d => d.document === y.titre) - demandes.some(d => d.document === x.titre));
    sectionDocs = h('section', {}, h('h2', {}, 'Les documents'),
      demandes.length ? h('p', { class: 'bandeau-demande', role: 'alert' }, demandes.some(d => d.rendre)
        ? '⛈️ Ton professeur te demande de lui rendre un document. Dépose-le (photo ou PDF) pour calmer la tempête sur le village.'
        : '⛈️ Ton professeur te demande un document. Ouvre-le pour calmer la tempête sur le village.') : null,
      partiesDocuments(b, docs, doc => {
        const demande = demandes.find(d => d.document === doc.titre);
        const vu = D.actionsDe(code).some(a => a.type === 'document-vu' && a.document === doc.titre);
        const ligne = h('button', { type: 'button', class: ['ligne-document', 'carte', 'voix-lire', demande && 'demande'], onclick: () => ouvrir(doc) },
          h('span', { class: 'icone-type', 'aria-hidden': 'true' }, demande ? '⛈️' : '📄'),
          h('span', { class: 'quoi' }, h('strong', { class: 'voix-phrase' }, doc.titre), h('span', { class: 'doux petit voix-phrase' }, demande?.message || doc.detail || '')),
          h('span', { class: ['voix-sauter', 'score', demande ? 'moyen' : vu ? 'bien' : 'vide'] }, demande ? (demande.rendre ? 'À déposer' : 'Demandé · Ouvrir') : vu ? '✓ Lu' : doc.fichier ? 'Ouvrir' : 'Voir'));
        // Un document à rendre (idée 179) : l'élève peut le déposer (photo ou PDF), son professeur le reçoit.
        return doc.a_rendre || demande?.rendre ? h('div', { class: 'document-a-rendre' }, ligne, zoneDepot(doc, code, () => afficher(main, [id]))) : ligne;
      }, demandes));
  }
  const cours = (await D.tousLesCours()).filter(c => c.mp === b.id);
  if (cours.length || !b.documents) {
    const code = D.codeConnecte();
    const bilans = await Promise.all(cours.map(c => bilanCours(code, c)));
    sectionCours = h('section', {}, h('h2', {}, 'Les cours'),
      cours.length ? h('div', { class: 'grille-cours' }, cours.map((c, i) => {
        const bl = bilans[i];
        // Ce qu'il reste à faire : cours jamais ouvert, ou exercices pas encore faits.
        const nouveauCours = !D.actionsDe(code).some(a => a.cours === c.id);
        const reste = bl.totalEx - bl.faits;
        const pastille = nouveauCours ? 'Nouveau !' : reste > 0 ? `${reste} exercice${reste > 1 ? 's' : ''} à faire` : null;
        return h('a', { class: ['carte-cours', `teinte-${c.couleur ?? 'vert'}`], href: `#/cours/${c.id}` },
          h('div', { class: 'bandeau' }, h('span', { class: 'module' }, `${b.code} · ${c.duree ?? ''}`), pastille ? h('span', { class: ['pastille-cours', nouveauCours && 'nouveau'] }, `❗ ${pastille}`) : null),
          h('div', { class: 'corps' },
            h('h2', {}, c.titre),
            h('p', { class: 'doux petit' }, `${bl.parties} parties · ${bl.totalEx} exercices${c.evaluation ? ' · 1 évaluation' : ''}`),
            h('div', { class: 'barre', role: 'progressbar', 'aria-valuenow': bl.avancement, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': 'Avancement' }, h('span', { style: `width:${bl.avancement}%` })),
            h('p', { class: 'petit' }, bl.avancement ? `${bl.avancement} % fait` : 'Pas encore commencé')));
      })) : h('p', { class: 'carte doux' }, 'Pas encore de cours dans ce bâtiment. Ton professeur les ajoutera bientôt.'));
  }

  // Idée 237 (17/12/2026) : lecture à voix haute des documents, si le professeur l'a activée pour ce bâtiment (village.json,
  // "lecture": true). Seulement ce qui est affiché (parties visibles, onglet ouvert) ; même voix et même accord que les cours.
  arreterLecture();
  const ecouter = b.lecture === true && sectionDocs ? boutonEcouter(sectionDocs) : null;
  if (ecouter) sectionDocs.insertBefore(h('div', { class: 'outils-partie' }, ecouter), sectionDocs.children[1] ?? null);
  vider(main,
    h('div', { class: 'bordures', html: bordures(b.style) }),
    h('a', { class: 'retour', href: '#/' }, '← Retour au village'),
    h('header', { class: ['entete-batiment', `style-${b.style}`] },
      illustration,
      h('div', {}, h('p', { class: 'module' }, `${b.code} · ${b.lieu}`), h('h1', {}, b.titre), h('p', {}, b.accroche ?? ''))),
    // Idée 228 : au secrétariat, le tableau de suivi de la recherche de stage.
    b.id === 'admin' ? h('a', { class: 'carte bouton-recherche-stage', href: '#/recherche-stage' },
      h('span', { class: 'icone-type', 'aria-hidden': 'true' }, '🔎'),
      h('span', { class: 'quoi' }, h('strong', {}, 'Ma recherche de stage'),
        h('span', { class: 'doux petit' }, (() => { const n = (D.actionsDe(D.codeConnecte()).filter(a => a.type === 'recherche-stage').at(-1)?.lignes ?? []).length;
          return n ? `${n} entreprise${n > 1 ? 's' : ''} dans ton tableau` : 'Note chaque entreprise contactée, les démarches et les rendez-vous.'; })())),
      h('span', { class: 'score vide' }, 'Ouvrir')) : null,
    sectionDocs, sectionCours,
    !sectionDocs && !sectionCours ? h('p', { class: 'carte doux' }, 'Rien pour toi ici pour le moment.') : null);
}
