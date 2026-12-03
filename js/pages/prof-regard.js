// Espace professeur : REGARDER les pages des élèves (demande d'Anthony, 03/12/2026).
//  1. Toutes les pages du site, en un clic, dans le mode professeur (tout débloqué).
//  2. L'espace d'UN élève : son village, sa forêt, sa progression, tels qu'il les voit. Son travail est lu dans son
//     espace en ligne (adresse déchiffrée avec son mot de passe, que le professeur voit après avoir retapé le sien),
//     et complété par ce qui est sur cet appareil.
// Dans les deux cas : CONSULTATION (rien n'est enregistré, pas de visite guidée) ; « Intervenir » après confirmation
// (règles dans donnees.js, barre du haut dans regard.js).
import { h } from '../dom.js';
import * as D from '../donnees.js';
import { motsDePasseEleves } from './mots-de-passe-prof.js';

const lienProf = (href, texte, detail = '') => h('a', { class: 'lien-page-eleve', href, onclick: () => D.ouvrirModeProf() },
  h('strong', {}, texte), detail ? h('span', { class: 'doux petit' }, detail) : null);

// 1. Toutes les pages du site, rangées comme dans le village.
export async function sectionPages() {
  const village = await D.lireJSON((await D.sommaire()).village ?? 'village.json').catch(() => ({ batiments: [] }));
  const cours = await D.tousLesCours().catch(() => []);
  const groupe = (titre, liens) => h('div', { class: 'groupe-pages' }, h('h3', {}, titre), h('div', { class: 'liste-pages' }, liens));
  return h('section', { class: 'carte pages-eleves' },
    h('h2', {}, '🗺️ Toutes les pages des élèves'),
    h('p', { class: 'doux' }, 'En un clic, dans le mode professeur (tout débloqué). On regarde en consultation : rien n\'est enregistré et les bulles d\'aide ne s\'ouvrent pas. Pour essayer, cliquez sur « Intervenir » en haut (avec confirmation).'),
    groupe('Le village', [lienProf('#/', '🏡 Le village', 'l\'accueil'),
      ...(village.batiments ?? []).map(b => lienProf(b.lien ?? `#/batiment/${b.id}`, `${b.code ?? b.id} · ${b.lieu ?? ''}`, b.titre ?? ''))]),
    groupe('Les cours', cours.length ? cours.map(c => lienProf(`#/cours/${c.id}`, c.titre, c.module ?? '')) : [h('p', { class: 'doux petit' }, 'Aucun cours en ligne.')]),
    groupe('Réviser et progresser', [lienProf('#/progression', '📈 Ma progression'), lienProf('#/reviser', '🧠 Réviser'), lienProf('#/leitner', '🗃️ Ma boîte à réviser'),
      lienProf('#/badges', '🏅 Ma vitrine de badges'), lienProf('#/mot-de-passe', '🔑 Changer mon mot de passe')]),
    groupe('La boîte à outils', [lienProf('#/outils', '🧰 La boîte à outils'), lienProf('#/plante-du-jour', '🌼 La plante du jour'), lienProf('#/bilan-semaine', '🪞 Mon bilan de la semaine'),
      lienProf('#/calendrier-jardin', '📅 Calendrier du jardin'), lienProf('#/guide', '📘 Mon guide du site')]));
}

// 2. L'espace d'un élève précis.
export function sectionEspaceEleve(classe, motsVisibles) {
  const choix = h('select', { 'aria-label': 'Élève' }, classe.eleves.map(e => h('option', { value: e.code }, e.code)));
  const mdp = motsVisibles ? null : h('input', { type: 'password', autocomplete: 'current-password', placeholder: 'Votre mot de passe (professeur)', 'aria-label': 'Votre mot de passe de professeur' });
  const message = h('p', { role: 'status', class: 'doux petit' });
  const bouton = h('button', { type: 'button', class: 'bouton principal' }, '👁 Voir son espace');
  bouton.onclick = async () => {
    message.className = 'doux petit'; message.textContent = 'Ouverture de son espace…'; bouton.disabled = true;
    try {
      const code = choix.value;
      const mots = motsVisibles ?? (mdp.value.trim() ? await motsDePasseEleves(classe, mdp.value) : null);
      if (!mots) { message.className = 'erreur'; message.textContent = mdp?.value.trim() ? 'Mot de passe faux.' : 'Tapez votre mot de passe de professeur.'; return; }
      const motEleve = mots.get(code);
      const { cleEspace, lireEspace } = await import('../en-commun.js');
      const cle = motEleve ? await cleEspace(code, motEleve) : null;
      const enLigne = cle ? await lireEspace(cle) : null;
      // Son travail en ligne, complété par ce qui est sur cet appareil (même numéro = même action).
      const ici = D.journalLocal().filter(a => a.code === code);
      const ids = new Set((enLigne ?? []).map(a => a.id));
      const actions = [...(enLigne ?? []), ...ici.filter(a => !ids.has(a.id))].sort((a, z) => String(a.date).localeCompare(String(z.date)));
      D.ouvrirRegard({ code, cle, actions, source: enLigne ? 'en-ligne' : 'appareil', le: new Date().toISOString() });
      location.hash = '#/';
    } finally { bouton.disabled = false; }
  };
  return h('section', { class: 'carte espace-eleve-prof' },
    h('h2', {}, '👤 Voir l\'espace d\'un élève'),
    h('p', { class: 'doux' }, 'Son village, sa forêt, ses cours et sa progression, exactement comme il les voit. En consultation : rien n\'est modifié. « Intervenir » (avec confirmation) enregistre à son nom, signé « professeur », et l\'envoie à l\'Atelier.'),
    h('p', { class: 'doux petit' }, 'Son travail est lu dans son espace en ligne (il faut le réseau, et la classe envoyée par l\'Atelier). Sinon, on voit seulement ce qu\'il a fait sur cet appareil.'),
    h('div', { class: 'ligne-espace-eleve' }, choix, mdp, bouton), message);
}
