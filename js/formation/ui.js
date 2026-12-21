// Ma formation (idée 235) : les petits éléments d'écran partagés par toutes les pages de la tuile.
import { h, vider } from '../dom.js';
import { textesSources, markdownVersBlocs, morceauxEnLigne, nomComplet } from './contenu.js';
import { calculer as calculerDeblocage } from './deblocage.js';
import { jourDe, maintenantISO } from './leitner.js';
import * as S from './synchro.js';

export const adresse = (f, ...suite) => `#/prof/formation/${[f, ...suite].filter(Boolean).map(encodeURIComponent).join('/')}`;

// Le haut d'une page de la tuile : retour, titre (couleur de la tuile « Ma formation »).
export const page = ({ retour, texteRetour, icone = '🎓', titre, detail = null }, ...contenu) =>
  h('div', { class: ['accueil-prof', 'page-prof', 'couleur-encre', 'ma-formation'] },
    h('a', { class: 'retour', href: retour }, `← ${texteRetour}`),
    h('h1', { class: 'titre-page-prof' }, h('span', { 'aria-hidden': 'true' }, icone), ' ', titre),
    detail ? h('p', { class: 'doux' }, detail) : null, ...contenu);

// « Complément à la formation » : ce qui ne vient pas des documents (vérifié dans au moins deux sources).
export const noteComplement = () => h('span', { class: 'note-complement', title: 'Ne vient pas des documents de la formation : vérifié dans au moins deux sources sérieuses.' }, 'Complément à la formation');

// Les sources : « 📄 Document, p. 3 » — sans lien (les PDF restent sur l'ordinateur).
export function sources(liste, contenu, { complement = false } = {}) {
  const textes = textesSources(liste, contenu);
  if (!textes.length && !complement) return null;
  return h('p', { class: 'sources-formation' }, textes.map(t => h('span', { class: 'source' }, '📄 ', t)), complement ? noteComplement() : null);
}

// Une notion, pour la remédiation après une erreur : définition, plus simple, exemple et ses pages.
export function remediation(notion, contenu, titre = 'Revoir la notion') {
  if (!notion) return null;
  return h('section', { class: 'remediation carte' },
    h('h3', {}, `💡 ${titre} : ${notion.intitule}`),
    notion.definition ? h('p', {}, h('strong', {}, 'Définition. '), notion.definition) : null,
    notion.explication_simple ? h('p', {}, h('strong', {}, 'Plus simplement. '), notion.explication_simple) : null,
    notion.exemple ? h('p', {}, h('strong', {}, 'Exemple. '), notion.exemple) : null,
    sources(notion.sources, contenu, { complement: notion.complement }));
}

// Une fiche de synthèse (petit Markdown) affichée sans HTML brut.
export function fiche(texte) {
  const enLigne = t => morceauxEnLigne(t).map(m => (m.gras ? h('strong', {}, m.texte) : m.italique ? h('em', {}, m.texte) : m.texte));
  return h('div', { class: 'fiche-synthese' }, markdownVersBlocs(texte).map(b => {
    if (b.type === 'titre') return h(`h${Math.min(5, b.niveau + 1)}`, {}, enLigne(b.texte));
    if (b.type === 'liste') return h(b.numerotee ? 'ol' : 'ul', {}, b.elements.map(e => h('li', {}, enLigne(e))));
    return h('p', {}, enLigne(b.texte));
  }));
}

// La ligne d'état : à jour, en attente (hors ligne), envoi en cours ; avec « Envoyer maintenant ».
export function etatEnvoi(formation) {
  const zone = h('p', { class: 'etat-envoi', role: 'status', 'aria-live': 'polite' });
  const dessiner = (texte, classe = '') => {
    const n = S.nombreEnAttente(formation.cle);
    vider(zone, h('span', { class: classe }, texte ?? (n ? `📱 ${n} élément${n > 1 ? 's' : ''} gardé${n > 1 ? 's' : ''} sur ce téléphone, envoyé${n > 1 ? 's' : ''} dès que possible` : (formation.horsLigne ? '📴 Hors ligne : révision possible avec ce qui est gardé sur ce téléphone' : '✓ À jour'))),
      n ? h('button', { type: 'button', class: 'lien petit', onclick: envoyer }, '↻ Envoyer maintenant') : null);
  };
  async function envoyer() {
    dessiner('⏳ Envoi…');
    const r = await S.synchroniser(formation);
    if (r.envoye) formation.horsLigne = false;
    dessiner(r.envoye ? null : r.horsLigne ? `📴 Pas de réseau : ${r.enAttente} élément(s) gardé(s) sur ce téléphone` : `⚠️ ${r.erreur ?? 'Envoi impossible pour l\'instant'}`, r.envoye ? '' : 'alerte-texte');
  }
  dessiner();
  zone.envoyer = envoyer;
  return zone;
}

// ——— Le déblocage progressif des chercheurs (idée 235, 18/12/2026) ———
// Un petit message en bas de l'écran (« Nouveau chercheur débloqué : X »), qui part tout seul.
export function annoncer(texte) {
  let zone = document.querySelector('.annonces-formation');
  if (!zone) { zone = h('div', { class: 'annonces-formation', role: 'status', 'aria-live': 'polite' }); document.body.append(zone); }
  const bulle = h('p', { class: 'annonce-formation' }, texte);
  zone.append(bulle);
  setTimeout(() => bulle.remove(), 6000);
}

// Le déblocage tel qu'il est maintenant ; les chercheurs qui viennent d'être débloqués sont notés (envoyés à l'Atelier)
// et annoncés. À appeler après une réponse, une consultation, ou en ouvrant la formation.
// annonce: false → on regarde seulement (rien n'est noté : le prochain appel normal notera ET annoncera).
export function deblocage(formation, { annonce = true } = {}) {
  const prog = S.progression(formation);
  const d = calculerDeblocage({ entete: formation.entete, chercheurs: formation.contenu.chercheurs, cartes: formation.contenu.cartes, etatsCartes: prog.cartes, etatsChercheurs: prog.chercheurs });
  if (d.nouveaux.length && annonce) {
    const jour = jourDe(), maj = maintenantISO();
    for (const id of d.nouveaux) {
      S.noterChercheur(formation.cle, id, { consulte_le: null, debloque_le: jour, maj, par: 'site' });
      const ch = formation.contenu.parId.chercheurs.get(id);
      if (ch) annoncer(`🔓 Nouveau chercheur débloqué : ${nomComplet(ch)}`);
    }
  }
  return d;
}
