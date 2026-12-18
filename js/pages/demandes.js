// Espace professeur : demander un document administratif important.
// Tant qu'un élève ne l'a pas ouvert (au secrétariat du village), une tempête souffle sur son village.
// Idée 179 : la demande peut être « à me rendre » : l'élève DÉPOSE alors le document (photo ou PDF), qui arrive dans
// l'Atelier (fiche de l'élève + notification) ; la tempête se calme seulement quand il l'a déposé.
// MAQUETTE : la demande vaut pour toute la classe et reste dans ce navigateur. Plus tard : envoyée depuis l'Atelier.
// Idée 232 (16/12/2026) : bouton « 📤 Dépôt possible » sur chaque document : les élèves peuvent le déposer à tout moment,
// sans tempête. Le choix part vers l'Atelier (signé), qui le met en ligne tout seul (depot-possible.js).
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { etatDepot, choisirDepot, renvoyerAttente } from '../depot-possible.js';

let dernierMessage = '';
const MESSAGES = {
  envoyee: 'Enregistré ✓ Le choix part vers l’Atelier, qui le met en ligne tout seul : 1 à 3 minutes si l’Atelier est ouvert, sinon à sa prochaine ouverture.',
  'pas-envoyee': 'Enregistré sur cet ordinateur ✓ Il partira vers l’Atelier dès que possible (pas de connexion pour l’instant).',
  refusee: 'L’envoi a été refusé. Reconnectez-vous à l’espace professeur, puis cliquez de nouveau.',
  'sans-cle': 'Pour l’envoyer à l’Atelier, reconnectez-vous à l’espace professeur, puis cliquez de nouveau.',
};

export async function afficher(main) {
  const village = await D.village();
  const classe = await D.classe();
  const docs = village.batiments.find(b => b.id === 'admin')?.documents ?? [];
  const demandes = D.demandesDocuments();   // après D.village() : celles de l'Atelier comprises
  const message = h('input', { type: 'text', id: 'd-message', placeholder: 'Ex. : à rapporter signé avant vendredi', maxlength: 120 });
  const rendre = h('input', { type: 'checkbox', id: 'd-rendre' });
  renvoyerAttente();

  const ligne = doc => {
    const d = demandes.find(x => x.document === doc.titre && !x.atelier);
    // Idée 238 : la demande envoyée par l'Atelier (pour toute la classe ou des élèves choisis) ; elle s'arrête dans l'Atelier.
    const da = demandes.find(x => x.document === doc.titre && x.atelier);
    const visesA = da ? classe.eleves.filter(e => D.concerne(da, e.code)) : [];
    const faitA = da ? visesA.filter(e => D.actionsDe(e.code).some(a => a.type === (da.rendre ? 'document-depose' : 'document-vu') && a.document === doc.titre && a.date >= da.date)).length : 0;
    const ligneAtelier = da ? h('span', { class: 'doux petit' }, `⛈️ Envoyée par l’Atelier le ${new Date(da.date).toLocaleDateString('fr-FR')}${da.rendre ? ' · à rendre' : ''} · ${Array.isArray(da.codes) ? `${visesA.length} élève${visesA.length > 1 ? 's' : ''}` : 'toute la classe'} · ${da.rendre ? 'déposé' : 'ouvert'} par ${faitA} sur ${visesA.length}${da.message ? ` · « ${da.message} »` : ''} (à arrêter dans l’Atelier)`) : null;
    const fait = d ? classe.eleves.filter(e => D.actionsDe(e.code).some(a => a.type === (d.rendre ? 'document-depose' : 'document-vu') && a.document === doc.titre && a.date >= d.date)).length : 0;
    const quoi = d?.rendre ? 'déposé' : 'ouvert';
    const e = etatDepot('admin', doc);
    const depot = h('button', { type: 'button', class: ['bouton', e.rendre ? 'principal' : 'secondaire'],
      title: e.rendre ? 'Les élèves peuvent déposer ce document (photo ou PDF) : cliquer pour l’arrêter' : 'Cliquer pour que les élèves puissent déposer ce document (photo ou PDF), à tout moment',
      onclick: async () => { depot.disabled = true; dernierMessage = MESSAGES[await choisirDepot('admin', doc.titre, !e.rendre)] ?? 'Enregistré.'; afficher(main); } },
      e.rendre ? '📤 Dépôt possible : oui' : '📤 Dépôt possible : non');
    const etat = e.enRoute ? ' · ✏️ En route vers l’Atelier : en ligne dans 1 à 3 minutes (si l’Atelier est ouvert).' : e.rendre ? ' · 📤 Les élèves peuvent le déposer.' : '';
    return h('div', { class: ['ligne-document', 'carte', (d || da) && 'demande'] },
      h('span', { class: 'icone-type', 'aria-hidden': 'true' }, d || da ? ((d ?? da).rendre ? '📤' : '⛈️') : '📄'),
      h('span', { class: 'quoi' }, h('strong', {}, doc.titre),
        h('span', { class: 'doux petit' }, d ? `Demandé le ${new Date(d.date).toLocaleDateString('fr-FR')}${d.rendre ? ' · à rendre' : ''} · ${quoi} par ${fait} élève${fait > 1 ? 's' : ''} sur ${classe.eleves.length}${d.message ? ` · « ${d.message} »` : ''}`
          : `${doc.detail ?? ''}${etat}`), ligneAtelier),
      h('span', { class: 'boutons-document' }, depot, d ? h('button', { type: 'button', class: 'bouton secondaire', onclick: () => { D.annulerDemande(doc.titre); afficher(main); } }, 'Arrêter la demande')
        : h('button', { type: 'button', class: 'bouton principal', onclick: () => { D.demanderDocument(doc.titre, message.value.trim(), rendre.checked); afficher(main); } }, '⛈️ Demander')));
  };

  vider(main,
    h('a', { class: 'retour', href: '#/prof' }, '← Espace professeur'),
    h('h1', {}, 'Documents demandés'),
    h('p', { class: 'doux' }, 'Demander un document déclenche une tempête sur le village des élèves (vent, pluie, éclairs) et une alerte sur le secrétariat. Elle se calme pour chaque élève dès qu\'il a ouvert le document (ou déposé, s\'il est à rendre).'),
    h('div', { class: 'champ carte' },
      h('label', { for: 'd-message' }, 'Petit message pour les élèves (facultatif)'), message,
      h('label', { class: 'case-a-cocher' }, rendre, ' À me rendre : l\'élève dépose une photo ou un PDF, je le reçois dans l\'Atelier (et par mail).')),
    dernierMessage ? h('p', { class: 'carte petit', role: 'status' }, dernierMessage) : null,
    h('div', { class: 'liste-documents' }, docs.map(ligne)));
  dernierMessage = '';
}
