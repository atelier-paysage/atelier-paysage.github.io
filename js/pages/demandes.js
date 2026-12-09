// Espace professeur : demander un document administratif important.
// Tant qu'un élève ne l'a pas ouvert (au secrétariat du village), une tempête souffle sur son village.
// Idée 179 : la demande peut être « à me rendre » : l'élève DÉPOSE alors le document (photo ou PDF), qui arrive dans
// l'Atelier (fiche de l'élève + notification) ; la tempête se calme seulement quand il l'a déposé.
// MAQUETTE : la demande vaut pour toute la classe et reste dans ce navigateur. Plus tard : envoyée depuis l'Atelier.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';

export async function afficher(main) {
  const village = await D.village();
  const classe = await D.classe();
  const docs = village.batiments.find(b => b.id === 'admin')?.documents ?? [];
  const demandes = D.demandesDocuments();
  const message = h('input', { type: 'text', id: 'd-message', placeholder: 'Ex. : à rapporter signé avant vendredi', maxlength: 120 });
  const rendre = h('input', { type: 'checkbox', id: 'd-rendre' });

  const ligne = doc => {
    const d = demandes.find(x => x.document === doc.titre);
    const fait = d ? classe.eleves.filter(e => D.actionsDe(e.code).some(a => a.type === (d.rendre ? 'document-depose' : 'document-vu') && a.document === doc.titre && a.date >= d.date)).length : 0;
    const quoi = d?.rendre ? 'déposé' : 'ouvert';
    return h('div', { class: ['ligne-document', 'carte', d && 'demande'] },
      h('span', { class: 'icone-type', 'aria-hidden': 'true' }, d ? (d.rendre ? '📤' : '⛈️') : '📄'),
      h('span', { class: 'quoi' }, h('strong', {}, doc.titre),
        h('span', { class: 'doux petit' }, d ? `Demandé le ${new Date(d.date).toLocaleDateString('fr-FR')}${d.rendre ? ' · à rendre' : ''} · ${quoi} par ${fait} élève${fait > 1 ? 's' : ''} sur ${classe.eleves.length}${d.message ? ` · « ${d.message} »` : ''}`
          : `${doc.detail ?? ''}${doc.a_rendre ? ' · Les élèves peuvent toujours le déposer.' : ''}`)),
      d ? h('button', { type: 'button', class: 'bouton secondaire', onclick: () => { D.annulerDemande(doc.titre); afficher(main); } }, 'Arrêter la demande')
        : h('button', { type: 'button', class: 'bouton principal', onclick: () => { D.demanderDocument(doc.titre, message.value.trim(), rendre.checked); afficher(main); } }, '⛈️ Demander'));
  };

  vider(main,
    h('a', { class: 'retour', href: '#/prof' }, '← Espace professeur'),
    h('h1', {}, 'Documents demandés'),
    h('p', { class: 'doux' }, 'Demander un document déclenche une tempête sur le village des élèves (vent, pluie, éclairs) et une alerte sur le secrétariat. Elle se calme pour chaque élève dès qu\'il a ouvert le document (ou déposé, s\'il est à rendre).'),
    h('div', { class: 'champ carte' },
      h('label', { for: 'd-message' }, 'Petit message pour les élèves (facultatif)'), message,
      h('label', { class: 'case-a-cocher' }, rendre, ' À me rendre : l\'élève dépose une photo ou un PDF, je le reçois dans l\'Atelier (et par mail).')),
    h('div', { class: 'liste-documents' }, docs.map(ligne)));
}
