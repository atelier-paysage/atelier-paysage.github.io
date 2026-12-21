// Espace professeur : demander un document administratif important.
// Tant qu'un élève ne l'a pas ouvert (au secrétariat du village), une tempête souffle sur son village.
// Idée 179 : la demande peut être « à me rendre » : l'élève DÉPOSE alors le document (photo ou PDF), qui arrive dans
// l'Atelier (fiche de l'élève + notification) ; la tempête se calme seulement quand il l'a déposé.
// Idée 232 (16/12/2026) : bouton « 📤 Dépôt possible » sur chaque document : les élèves peuvent le déposer à tout moment,
// sans tempête. Le choix part vers l'Atelier (signé), qui le met en ligne tout seul (depot-possible.js).
// Idée 238 : les demandes envoyées par l'Atelier (toute la classe ou des élèves choisis) sont montrées ici.
// Idée 239 (18/12/2026) : deux boutons séparés, « 📖 Demander la lecture » et « 📤 Demander le dépôt ». Pour la vraie
// classe, la demande part vers l'Atelier (signée, demande-document.js), qui la met en ligne : les élèves la reçoivent.
// Le détail par élève (quand il a ouvert, quand il a déposé) est REPLIÉ : « 👥 Voir le détail des élèves ».
// Le choix de la classe n'apparaît que s'il y a plusieurs classes (le site n'en a qu'une pour l'instant).
// Classe d'essai (élèves fictifs) : la demande reste dans ce navigateur, comme avant.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { etatDepot, choisirDepot, renvoyerAttente } from '../depot-possible.js';
import { envoyerDemande, enRoute, renvoyerAttente as renvoyerDemandes, detailEleves } from '../demande-document.js';
import { preparerTravailClasse } from './resultats-classe.js';

let dernierMessage = '';
const ouverts = new Set();   // les documents dont le détail est déplié (pendant la visite de la page)
const MESSAGES = {
  envoyee: 'Enregistré ✓ Le choix part vers l’Atelier, qui le met en ligne tout seul : 1 à 3 minutes si l’Atelier est ouvert, sinon à sa prochaine ouverture.',
  'pas-envoyee': 'Enregistré sur cet ordinateur ✓ Il partira vers l’Atelier dès que possible (pas de connexion pour l’instant).',
  refusee: 'L’envoi a été refusé. Reconnectez-vous à l’espace professeur, puis cliquez de nouveau.',
  'sans-cle': 'Pour l’envoyer à l’Atelier, reconnectez-vous à l’espace professeur, puis cliquez de nouveau.',
};
const jour = iso => new Date(iso).toLocaleDateString('fr-FR');
const quand = iso => new Date(iso).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(' ', ' à ');

export async function afficher(main) {
  const classe = await D.classe();
  const classeReelle = (classe.eleves ?? []).some(e => e.espace_prof);
  await preparerTravailClasse(classe, { attente: () => vider(main, h('h1', {}, 'Documents demandés'), h('p', { class: 'doux', role: 'status' }, '⏳ Lecture du travail des élèves en ligne…')) });
  const village = await D.village();
  const docs = village.batiments.find(b => b.id === 'admin')?.documents ?? [];
  const demandes = D.demandesDocuments();   // après D.village() : celles de l'Atelier comprises
  const message = h('input', { type: 'text', id: 'd-message', placeholder: 'Ex. : à rapporter signé avant vendredi', maxlength: 120 });
  renvoyerAttente();
  renvoyerDemandes();
  const classes = [classe];   // une seule classe sur le site pour l'instant ; le choix apparaît s'il y en a plusieurs
  let classeChoisie = classe;

  const demander = async (doc, rendre) => {
    if (!classeReelle) { D.demanderDocument(doc.titre, message.value.trim(), rendre); afficher(main); return; }
    dernierMessage = MESSAGES[await envoyerDemande(doc.titre, { rendre, message: message.value })] ?? 'Enregistré.';
    afficher(main);
  };
  const arreter = async (doc, d) => {
    if (!d.atelier) { D.annulerDemande(doc.titre); afficher(main); return; }
    if (!confirm(`Arrêter la demande « ${doc.titre} » ? La tempête ne soufflera plus pour ce document.`)) return;
    dernierMessage = MESSAGES[await envoyerDemande(doc.titre, { arreter: true })] ?? 'Enregistré.';
    afficher(main);
  };

  // Le détail par élève, déplié sur demande.
  const zoneDetail = (doc, d) => {
    const lignes = detailEleves(classeChoisie.eleves ?? [], D.actionsDe, doc.titre, d);
    const choix = classes.length > 1 ? h('label', { class: 'petit' }, 'Classe : ',
      h('select', { onchange: e => { classeChoisie = classes[Number(e.target.value)]; afficher(main); } },
        classes.map((c, i) => h('option', { value: i, selected: c === classeChoisie }, c.nom)))) : null;
    return h('div', { class: 'detail-demande' }, choix,
      h('div', { class: 'defilement' }, h('table', { class: 'tableau-classe tableau-detail-demande' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Élève'), d ? h('th', {}, 'Demande') : null, h('th', {}, 'Ouvert le'), h('th', {}, 'Déposé le'))),
        h('tbody', {}, lignes.map(e => h('tr', { class: e.concerne ? null : 'pas-concerne' },
          h('th', {}, e.code),
          d ? h('td', { class: !e.concerne ? '' : e.faitLe ? 'bien' : 'faible' }, !e.concerne ? 'pas concerné' : e.faitLe ? `✅ ${d.rendre ? 'déposé' : 'lu'} le ${quand(e.faitLe)}` : '⏳ pas encore') : null,
          h('td', { title: e.vus.length > 1 ? e.vus.map(quand).join('\n') : null }, e.vus.length ? `${quand(e.vus[0])}${e.vus.length > 1 ? ` (${e.vus.length} fois)` : ''}` : '—'),
          h('td', {}, e.depots.length ? e.depots.map(x => `${quand(x.date)}${x.nom ? ` · ${x.nom}` : ''}`).join(' ; ') : '—')))))),
      h('p', { class: 'doux petit' }, classeReelle ? 'Le document déposé est rangé dans l’Atelier, dans la fiche de l’élève.' : 'Classe d’essai : seulement ce qui a été fait sur cet ordinateur.'));
  };

  const ligne = doc => {
    const local = demandes.find(x => x.document === doc.titre && !x.atelier);
    const enLigne = demandes.find(x => x.document === doc.titre && x.atelier) ?? null;
    const route = classeReelle ? enRoute(doc.titre, enLigne) : null;
    const d = local ?? enLigne;
    const vises = d ? classe.eleves.filter(e => D.concerne(d, e.code)) : [];
    const faits = d ? detailEleves(vises, D.actionsDe, doc.titre, d).filter(e => e.faitLe).length : 0;
    const e = etatDepot('admin', doc);
    const depot = h('button', { type: 'button', class: ['bouton', e.rendre ? 'principal' : 'secondaire'],
      title: e.rendre ? 'Les élèves peuvent déposer ce document (photo ou PDF) : cliquer pour l’arrêter' : 'Cliquer pour que les élèves puissent déposer ce document (photo ou PDF), à tout moment, sans tempête',
      onclick: async () => { depot.disabled = true; dernierMessage = MESSAGES[await choisirDepot('admin', doc.titre, !e.rendre)] ?? 'Enregistré.'; afficher(main); } },
      e.rendre ? '📤 Dépôt possible : oui' : '📤 Dépôt possible : non');
    const resume = d
      ? `${d.rendre ? '📤 Dépôt demandé' : '📖 Lecture demandée'} le ${jour(d.date)} · ${Array.isArray(d.codes) ? `${vises.length} élève${vises.length > 1 ? 's' : ''}` : 'toute la classe'} · ${d.rendre ? 'déposé' : 'lu'} par ${faits} sur ${vises.length}${d.message ? ` · « ${d.message} »` : ''}`
      : `${doc.detail ?? ''}${e.enRoute ? ' · ✏️ Dépôt possible en route vers l’Atelier.' : e.rendre ? ' · 📤 Les élèves peuvent le déposer.' : ''}`;
    const enCours = route ? h('span', { class: 'petit en-route-demande' }, route.arreter ? '✏️ Arrêt en route vers l’Atelier : en ligne dans 1 à 3 minutes (si l’Atelier est ouvert).'
      : `✏️ ${route.rendre ? 'Dépôt demandé' : 'Lecture demandée'} : en route vers l’Atelier, en ligne dans 1 à 3 minutes (si l’Atelier est ouvert).`) : null;
    const ouvert = ouverts.has(doc.titre);
    const boutonDetail = h('button', { type: 'button', class: 'bouton secondaire', 'aria-expanded': String(ouvert),
      onclick: () => { if (ouvert) ouverts.delete(doc.titre); else ouverts.add(doc.titre); afficher(main); } },
      ouvert ? '👥 Masquer le détail' : '👥 Voir le détail des élèves');
    const boutons = d
      ? [h('button', { type: 'button', class: 'bouton secondaire', onclick: () => arreter(doc, d) }, 'Arrêter la demande')]
      : route && !route.arreter ? []
      : [h('button', { type: 'button', class: 'bouton principal', title: 'Une tempête souffle sur le village jusqu’à ce que l’élève ait ouvert le document', onclick: () => demander(doc, false) }, '📖 Demander la lecture'),
        h('button', { type: 'button', class: 'bouton principal', title: 'Une tempête souffle sur le village jusqu’à ce que l’élève ait déposé le document (photo ou PDF)', onclick: () => demander(doc, true) }, '📤 Demander le dépôt')];
    return h('div', { class: ['ligne-document-prof', 'carte', d && 'demande'] },
      h('div', { class: 'ligne-document' },
        h('span', { class: 'icone-type', 'aria-hidden': 'true' }, d ? (d.rendre ? '📤' : '📖') : '📄'),
        h('span', { class: 'quoi' }, h('strong', {}, doc.titre), h('span', { class: 'doux petit' }, resume), enCours),
        h('span', { class: 'boutons-document' }, ...boutons, depot, boutonDetail)),
      ouvert ? zoneDetail(doc, d) : null);
  };

  vider(main,
    h('a', { class: 'retour', href: '#/prof' }, '← Espace professeur'),
    h('h1', {}, 'Documents demandés'),
    h('p', { class: 'doux' }, '📖 Demander la lecture : une tempête souffle sur le village de l’élève (vent, pluie, éclairs) jusqu’à ce qu’il ait ouvert le document au secrétariat. 📤 Demander le dépôt : la tempête dure jusqu’à ce qu’il ait déposé le document (photo ou PDF), que vous recevez dans l’Atelier.'),
    classeReelle ? null : h('p', { class: 'bandeau-maquette' }, 'Classe d’essai (élèves fictifs) : la demande reste dans ce navigateur.'),
    h('div', { class: 'champ carte' }, h('label', { for: 'd-message' }, 'Petit message pour les élèves (facultatif)'), message),
    dernierMessage ? h('p', { class: 'carte petit', role: 'status' }, dernierMessage) : null,
    h('div', { class: 'liste-documents' }, docs.map(ligne)));
  dernierMessage = '';
}
