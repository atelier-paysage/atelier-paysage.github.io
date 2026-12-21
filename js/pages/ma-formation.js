// La tuile « Ma formation » de l'espace professeur (idée 235, décision d'Anthony du 17/12/2026 : « Pour la tuile Ma
// formation mets tout en place pour un accès en ligne »). Réviser sa formation (CAPPEI…) sur le téléphone.
//   #/prof/formation                      connexion Firebase, puis choix de la formation
//   #/prof/formation/<f>                  le menu : révision du jour, exercices, chercheurs, fiches, rendus et planning
//   #/prof/formation/<f>/<écran>/<id>     les écrans (ma-formation-reviser.js, ma-formation-consulter.js)
// PROTECTION : le code de cette page est public (comme tout le site), les données NON : elles sont dans Firestore, sous
// formation/{uid}, et seules les règles de Google décident (compte Firebase d'Anthony seulement). Sans connexion, rien
// n'apparaît. Les PDF ne partent jamais : les sources sont écrites « document, page », sans lien.
import { h, vider } from '../dom.js';
import * as F from '../formation/firebase.js';
import * as S from '../formation/synchro.js';
import * as L from '../formation/leitner.js';
import { adresse, page, etatEnvoi, deblocage } from '../formation/ui.js';
import { accessible } from '../formation/deblocage.js';
import { dateCourte } from '../formation/contenu.js';

let chargee = null;   // la formation ouverte (gardée le temps de l'onglet : on ne relit pas Firestore à chaque écran)

export async function afficher(main, [f, ecran, id] = []) {
  vider(main, page({ retour: '#/prof', texteRetour: 'Espace professeur', titre: 'Ma formation' }, h('p', { class: 'doux' }, '⏳ Chargement…')));
  if (!F.session()) return ecranConnexion(main, () => afficher(main, [f, ecran, id]));
  try {
    if (!f) return await ecranChoix(main);
    if (chargee?.cle !== f) chargee = await S.chargerFormation(f);
    if (!chargee) { vider(main, page({ retour: adresse(), texteRetour: 'Mes formations', titre: 'Formation introuvable' }, h('p', {}, 'Cette formation n\'est pas (ou plus) en ligne.'))); return; }
    installerEnvoiAuto(chargee);
    if (!ecran) return ecranMenu(main, chargee);
    const ecrans = { revision: 'reviser', exercices: 'reviser', chercheurs: 'consulter', fiches: 'consulter', planning: 'consulter' };
    if (!ecrans[ecran]) { location.hash = adresse(f); return; }
    const m = await import(`./ma-formation-${ecrans[ecran]}.js`);
    await m.afficher(main, chargee, ecran, id);
  } catch (e) {
    if (e.code === 'PERMISSION_DENIED' || e.code === 'TOKEN_EXPIRED' || e.code === 'INVALID_REFRESH_TOKEN' || e.code === 'USER_NOT_FOUND') {
      chargee = null;
      // Session expirée : on ne garde pas la session, mais on GARDE ce qui attend d'être envoyé (rangé sous le même
      // compte : il partira à la prochaine connexion). Compte refusé : on efface tout ce qui le concerne.
      if (e.code === 'PERMISSION_DENIED') await S.toutOublier(); else F.seDeconnecter();
      return ecranConnexion(main, () => afficher(main, [f, ecran, id]), e.message);
    }
    throw e;
  }
}

// La connexion : le compte Firebase de l'Atelier. Le mot de passe n'est jamais gardé.
async function ecranConnexion(main, apres, message = '') {
  const essai = await F.enEssai().catch(() => false);
  const email = h('input', { id: 'formation-email', type: 'email', autocomplete: 'username', required: true, spellcheck: 'false', autocapitalize: 'off' });
  const mdp = h('input', { id: 'formation-mdp', type: 'password', autocomplete: 'current-password', required: true });
  const rester = h('input', { id: 'formation-rester', type: 'checkbox', checked: true });
  const erreur = h('p', { class: 'erreur', role: 'alert' }, message);
  const bouton = h('button', { class: 'bouton principal large', type: 'submit' }, 'Se connecter');
  const envoyer = async e => {
    e.preventDefault();
    bouton.disabled = true; erreur.textContent = '';
    try {
      await F.seConnecter(email.value, mdp.value, rester.checked);
      mdp.value = '';
      await S.chargerListe();                      // vérifie tout de suite que ce compte a bien le droit (règles Firestore)
      apres();
    } catch (err) {
      mdp.value = '';
      if (err.code === 'PERMISSION_DENIED') await S.toutOublier();
      erreur.textContent = err.code === 'HORS_LIGNE' ? 'Pas de réseau : la première connexion demande Internet.'
        : err.code === 'PERMISSION_DENIED' ? 'Ce compte n\'a pas accès à « Ma formation » : seul le compte Firebase de l\'Atelier y a droit.' : err.message;
    } finally { bouton.disabled = false; }
  };
  vider(main, page({ retour: '#/prof', texteRetour: 'Espace professeur', titre: 'Ma formation', detail: 'Réviser ma formation sur le téléphone : révision du jour, exercices, chercheurs, fiches, planning.' },
    essai ? bandeauEssai(true) : null,
    h('form', { class: 'carte connexion-formation', onsubmit: envoyer },
      h('p', {}, '🔒 Cet espace est ', h('strong', {}, 'personnel'), '. Connectez-vous avec votre ', h('strong', {}, 'compte Firebase'),
        ' — le même que dans l\'Atelier (Réglages → Site des élèves). Personne d\'autre ne peut lire ces données : c\'est Google qui l\'impose.'),
      h('label', { for: 'formation-email' }, 'E-mail'), email,
      h('label', { for: 'formation-mdp' }, 'Mot de passe Firebase'), mdp,
      h('label', { class: 'case-filtre', for: 'formation-rester' }, rester, ' Rester connecté sur cet appareil (pour réviser sans réseau)'),
      erreur, bouton,
      h('p', { class: 'doux petit' }, 'Le mot de passe n\'est jamais gardé : seulement une clé de session, effacée par « Se déconnecter ».'))));
  email.focus();
}

const bandeauEssai = (connexion = false) => h('p', { class: 'bandeau-essai' }, '🧪 Essai sur l\'ordinateur : faux Firebase et données fictives, rien ne part vers Google.',
  connexion ? h('span', { class: 'petit' }, ' Compte d\'essai : prof.essai@exemple.test / essai-formation') : null);

// Le choix de la formation.
async function ecranChoix(main) {
  const { liste, horsLigne } = await S.chargerListe();
  const essai = await F.enEssai().catch(() => false);
  vider(main, page({ retour: '#/prof', texteRetour: 'Espace professeur', titre: 'Ma formation', detail: 'Choisissez la formation à travailler.' },
    essai ? bandeauEssai() : null,
    horsLigne ? h('p', { class: 'doux' }, '📴 Hors ligne : liste gardée sur ce téléphone.') : null,
    liste.length ? h('div', { class: 'tuiles-prof' }, liste.map(x => h('a', { class: 'tuile-prof tuile-couleur couleur-encre', href: adresse(x.cle) },
      h('span', { class: 'icone', 'aria-hidden': 'true' }, '🎓'), h('strong', {}, x.titre),
      h('span', { class: 'doux petit' }, [x.organisme, x.maj ? `mise à jour le ${dateCourte(x.maj)}` : null].filter(Boolean).join(' · ')))))
      : h('p', { class: 'carte' }, 'Rien n\'est encore en ligne. Dans l\'Atelier : espace Formation → « Mettre en ligne ma formation ».'),
    boutonDeconnexion(main)));
}

function boutonDeconnexion(main) {
  const s = F.session();
  return h('p', { class: 'doux petit pied-formation' }, `Connecté : ${s?.email ?? ''} · `,
    h('button', { type: 'button', class: 'lien petit', onclick: async () => {
      const n = chargee ? S.nombreEnAttente(chargee.cle) : 0;
      if (n && !confirm(`${n} élément(s) ne sont pas encore envoyés : ils seront perdus. Se déconnecter quand même ?`)) return;
      if (!confirm('Se déconnecter ? Le contenu gardé sur cet appareil sera effacé.')) return;
      chargee = null; await S.toutOublier(); location.hash = '#/prof/formation'; afficher(main);
    } }, 'Se déconnecter'));
}

// Le menu d'une formation, en tuiles, avec les boîtes de Leitner.
function ecranMenu(main, formation) {
  const { contenu, cle: f } = formation;
  const d = deblocage(formation);                         // idée 235 (18/12) : les chercheurs se débloquent petit à petit
  const prog = S.progression(formation);
  const cartes = contenu.cartes.filter(c => accessible(c, d.debloques));
  const aRevoir = L.cartesDuJour(cartes, prog.cartes).length;
  const boites = L.compterBoites(cartes, prog.cartes);
  const jour = L.jourDe();
  const etapes = contenu.rendus.flatMap(r => r.etapes ?? []);
  const enRetard = etapes.filter(e => L.etatEtape(e, prog.etapes[e.id], jour) === 'en-retard').length;
  const prochain = contenu.rendus.filter(r => !r.rendu_le && r.date_rendu >= jour).sort((a, b) => (a.date_rendu < b.date_rendu ? -1 : 1))[0];
  const tuile = (ecran, icone, titre, detail, pastille = null, alerte = false) => h('a', { class: 'tuile-prof tuile-couleur couleur-encre', href: adresse(f, ecran) },
    h('span', { class: 'icone', 'aria-hidden': 'true' }, icone), h('strong', {}, titre), h('span', { class: 'doux petit' }, detail),
    pastille ? h('span', { class: ['pastille-outil', alerte && 'alerte'] }, pastille) : null);
  vider(main, page({ retour: adresse(), texteRetour: 'Mes formations', titre: formation.entete.titre, detail: formation.entete.organisme },
    formation.entete.cle === 'formation-essai' ? bandeauEssai() : null,
    etatEnvoi(formation),
    h('div', { class: 'boites-leitner', 'aria-label': 'Mes boîtes de révision' }, boites.map((n, i) => h('div', { class: ['boite-leitner', `boite-${i}`] },
      h('strong', {}, n), h('span', { class: 'petit' }, i ? `boîte ${i}` : 'jamais vues')))),
    h('div', { class: 'tuiles-prof tuiles-formation' },
      tuile('revision', '🧠', 'Révision du jour', 'Les cartes à revoir aujourd\'hui, avec votre degré de certitude', aRevoir ? `${aRevoir} carte${aRevoir > 1 ? 's' : ''} à revoir` : '✅ rien à revoir'),
      tuile('exercices', '✍️', 'Exercices', 'QCM, vrai ou faux, paires, textes à trous, ordre, questions ouvertes', `${contenu.questions.filter(q => accessible(q, d.debloques)).length} questions`),
      tuile('chercheurs', '👤', 'Les chercheurs', 'Une carte par auteur cité : dates, notions, principes, où il est cité', d.actif ? `${d.debloques.size} / ${contenu.chercheurs.length} débloqués` : `${contenu.chercheurs.length} cartes`),
      tuile('fiches', '📄', 'Fiches de synthèse', 'Les fiches et tableaux de chaque module', `${contenu.fiches.length} fiche${contenu.fiches.length > 1 ? 's' : ''}`),
      tuile('planning', '📅', 'Rendus et planning', prochain ? `Prochain rendu : ${prochain.titre}, le ${dateCourte(prochain.date_rendu)}` : 'Les dossiers à rendre et leurs étapes',
        enRetard ? `⚠️ ${enRetard} étape${enRetard > 1 ? 's' : ''} en retard` : `${contenu.rendus.length} rendu${contenu.rendus.length > 1 ? 's' : ''}`, !!enRetard)),
    boutonDeconnexion(main)));
}

// L'envoi automatique : au retour du réseau, et quand on quitte la page ou l'application (téléphone mis en veille).
let envoiInstalle = false;
function installerEnvoiAuto(formation) {
  if (envoiInstalle) return;
  envoiInstalle = true;
  const envoyer = () => { if (chargee && S.nombreEnAttente(chargee.cle)) S.synchroniser(chargee).catch(() => null); };
  addEventListener('online', envoyer);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') envoyer(); });
  if (S.nombreEnAttente(formation.cle)) envoyer();
}
