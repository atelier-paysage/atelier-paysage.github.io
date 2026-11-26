// Espace professeur : demander un document administratif important.
// Tant qu'un élève ne l'a pas ouvert (au secrétariat du village), une tempête souffle sur son village.
// MAQUETTE : la demande vaut pour toute la classe et reste dans ce navigateur. Plus tard : envoyée depuis l'Atelier.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';

export async function afficher(main) {
  const village = await D.village();
  const classe = await D.classe();
  const docs = village.batiments.find(b => b.id === 'admin')?.documents ?? [];
  const demandes = D.demandesDocuments();
  const message = h('input', { type: 'text', id: 'd-message', placeholder: 'Ex. : à rapporter signé avant vendredi', maxlength: 120 });

  const ligne = doc => {
    const d = demandes.find(x => x.document === doc.titre);
    const ontVu = d ? classe.eleves.filter(e => D.actionsDe(e.code).some(a => a.type === 'document-vu' && a.document === doc.titre && a.date >= d.date)).length : 0;
    return h('div', { class: ['ligne-document', 'carte', d && 'demande'] },
      h('span', { class: 'icone-type', 'aria-hidden': 'true' }, d ? '⛈️' : '📄'),
      h('span', { class: 'quoi' }, h('strong', {}, doc.titre),
        h('span', { class: 'doux petit' }, d ? `Demandé le ${new Date(d.date).toLocaleDateString('fr-FR')} · ouvert par ${ontVu} élève${ontVu > 1 ? 's' : ''} sur ${classe.eleves.length}${d.message ? ` · « ${d.message} »` : ''}` : doc.detail ?? '')),
      d ? h('button', { type: 'button', class: 'bouton secondaire', onclick: () => { D.annulerDemande(doc.titre); afficher(main); } }, 'Arrêter la demande')
        : h('button', { type: 'button', class: 'bouton principal', onclick: () => { D.demanderDocument(doc.titre, message.value.trim()); afficher(main); } }, '⛈️ Demander'));
  };

  vider(main,
    h('a', { class: 'retour', href: '#/prof' }, '← Espace professeur'),
    h('h1', {}, 'Documents demandés'),
    h('p', { class: 'doux' }, 'Demander un document déclenche une tempête sur le village des élèves (vent, pluie, éclairs) et une alerte sur le secrétariat. Elle se calme pour chaque élève dès qu\'il a ouvert le document.'),
    h('div', { class: 'champ carte' }, h('label', { for: 'd-message' }, 'Petit message pour les élèves (facultatif)'), message),
    h('div', { class: 'liste-documents' }, docs.map(ligne)));
}
