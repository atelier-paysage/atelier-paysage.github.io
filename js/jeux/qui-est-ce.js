// Le « Qui est-ce ? » (d'après les jeux papier d'Anthony : machines du paysage, outillage manuel ; et les végétaux).
// L'ordinateur cache une carte. Chacun son tour pose une question (oui / non), puis retourne lui-même les cartes qui ne
// correspondent plus (c'est là qu'on réfléchit !). Quand on pense savoir : « Je propose une carte ».
//   - à plusieurs, en compétition : celui qui trouve gagne des points (moins il a fallu de questions, plus il en gagne) ;
//     une mauvaise proposition fait passer le tour ; 1 manche par joueur (au plus 4) ;
//   - en coopération : l'équipe doit trouver en 6 questions au plus, sur 3 manches (gagné si 2 manches réussies) ;
//   - seul : 3 manches.
// Écran (demande d'Anthony, 25/11/2026) : nom du jeu, consigne, les cartes en PHOTO, puis 3 tuiles : « Je propose une carte »,
// « Retourner pour moi » (aide), « Idées de questions » (repliées, jamais montrées d'office). On peut TAPER sa question :
// l'ordinateur la reconnaît (mots du paquet) et répond oui / non (ex. « Est-ce un arbre ? »).
// Paquets dans contenu/qui-est-ce.json (le professeur peut en ajouter).
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { melanger } from './paquet.js';
import { marquerTour } from './tour-joueur.js';
import { sonQui } from './qui-est-ce-sons.js';
import * as Anim from './qui-est-ce-anim.js';   // les mouvements de papier (idée 341)
import { scene, photo, nomCourt, tampon, picto, choixPaquet, jardiniers } from './qui-est-ce-decor.js';   // l'habillage en papier découpé

const MAX_QUESTIONS_COOP = 6;

export async function jouer(zone, { joueurs, fin, coop = false, categorie = null, table = null }) {
  const { paquets } = await D.lireJSON('qui-est-ce.json');
  // À deux, chacun sur son ordinateur (27/11/2026) : chaque joueur choisit sa carte secrète (qui-est-ce-deux.js).
  if (table?.enLigne) { (await import('./qui-est-ce-deux.js')).jouerADeux(zone, { paquets, joueurs, fin, table, categorie }); return; }
  // Choisir le paquet (les végétaux d'office en Reconnaissance des végétaux).
  const choisir = () => { vider(zone, choixPaquet(paquets, categorie, commencer)); Anim.ouvrirEventails(zone); };
  choisir();

  function commencer(paquet) {
    const manches = coop || joueurs.length === 1 ? 3 : Math.min(4, Math.max(2, joueurs.length));
    const scores = joueurs.map(() => 0);
    const jardinier = jardiniers(joueurs.length, undefined, table?.avatars);   // tirés au hasard à chaque partie
    let manche = 0, reussies = 0, qui = 0;

    function nouvelleManche() {
      if (manche >= manches) { fin(scores, coop ? { gagne: reussies >= 2, detail: `${reussies} manche${reussies > 1 ? 's' : ''} sur ${manches} trouvée${reussies > 1 ? 's' : ''}` } : {}); return; }
      manche++;
      sonQui('eventail');
      const cachee = melanger(paquet.cartes)[0];
      const retournees = new Set();
      const posees = [];                                // [cle, vrai pour la carte cachée]
      let proposer = false, finie = false;
      const historique = h('ul', { class: 'historique-qui' });
      const message = h('p', { class: 'retour-question', role: 'status', 'aria-live': 'polite' });
      const grille = h('div', { class: ['grille-qui', `paquet-${paquet.id}`] });
      const idees = h('div', { class: 'idees-qui', hidden: true });
      const decor = h('div', {}, scene());              // le paysage et la carte cachée ; sa photo apparaît à la fin de la manche
      const statut = h('div', { class: 'statut-jeu' });
      const suite = h('div', { class: 'suite-qui' });
      const aQuiTexte = h('p', { class: 'a-qui' });
      const repond = (carte, cle) => carte.oui.includes(cle);
      const plusDeQuestions = () => coop && posees.length >= MAX_QUESTIONS_COOP;
      const tourSuivant = () => { if (joueurs.length > 1) qui = (qui + 1) % joueurs.length; };
      const majAQui = () => { aQuiTexte.textContent = finie ? '' : joueurs.length > 1 ? `Au tour de ${joueurs[qui]}${coop ? ' (pour l’équipe)' : ''}` : 'À toi'; marquerTour(zone, { joueurs, qui, table, equipe: coop, pastilles: !coop }); Anim.saluer(zone); };

      const dessinerStatut = () => vider(statut,
        joueurs.length > 1 && !coop ? joueurs.map((j, i) => h('span', { class: ['joueur', i === qui && 'a-toi'] }, jardinier(i), `${j} : ${scores[i]}`)) : h('span', { class: 'joueur a-toi' }, coop ? `Équipe · ${posees.length} / ${MAX_QUESTIONS_COOP} questions` : `Points : ${scores[0]}`),
        h('span', { class: 'message' }, `Manche ${manche} / ${manches}`));
      // Les cartes : la PHOTO (stock d'images de l'Atelier) ou, à défaut, l'icône.
      // Toucher la carte la retourne ; la petite loupe 🔍 montre la photo EN GRAND (demande d'Anthony, 25/11/2026).
      function retourner(c) {
        const couchee = retournees.has(c.nom);
        sonQui(couchee ? 'releve' : 'couche');
        if (couchee) retournees.delete(c.nom); else retournees.add(c.nom);
        dessinerGrille();
        Anim.basculerCartes(zone, [paquet.cartes.indexOf(c)]);
      }
      const dessinerGrille = () => vider(grille, paquet.cartes.map(c => h('div', { class: 'case-qui' },
        h('button', { type: 'button', class: ['carte-qui', c.image && 'avec-photo', retournees.has(c.nom) && 'retournee', proposer && 'proposable'], disabled: finie,
          'aria-pressed': String(retournees.has(c.nom)), 'aria-label': retournees.has(c.nom) ? `${c.nom} (retournée)` : c.nom,
          onclick: () => (proposer ? proposition(c) : retourner(c)) },
          photo(c),
          h('span', { class: 'nom-qui sans-lignes' }, nomCourt(c))),
        c.image && !retournees.has(c.nom) ? h('button', { type: 'button', class: 'loupe-qui', title: 'Voir la photo en grand', 'aria-label': `Voir la photo en grand : ${c.nom}`, onclick: () => agrandir(c) }, '🔍') : null)));
      // Les idées de questions : repliées, on les ouvre seulement si on en a besoin.
      const dessinerIdees = () => vider(idees, h('p', { class: 'doux petit' }, 'Touche une idée pour la poser :'), h('div', { class: 'liste-idees' }, Object.entries(paquet.questions).map(([cle, texte]) => {
        const deja = posees.some(([k]) => k === cle);
        return h('button', { type: 'button', class: ['question-qui', deja && 'posee'], disabled: deja || finie || proposer || plusDeQuestions(), onclick: () => poser(cle) }, texte);
      })));

      function poser(cle, inverse = false, texteTape = null) {
        if (finie || plusDeQuestions()) return;
        const vrai = repond(cachee, cle), oui = inverse ? !vrai : vrai;
        posees.push([cle, vrai]); sonQui(oui ? 'oui' : 'non');
        const ligne = h('li', {}, `${texteTape ?? paquet.questions[cle]} `, tampon(oui)), reponse = tampon(oui);
        historique.prepend(ligne);
        vider(message, reponse, ' ', h('span', {}, `Retourne les cartes qui ne correspondent plus.${plusDeQuestions() ? ' Plus de questions : il faut proposer !' : ''}`));
        tourSuivant();
        dessinerStatut(); dessinerIdees(); majAQui();
        Anim.tamponner(reponse); Anim.apparaitre(ligne);
      }
      // Une question tapée par l'élève (« Est-ce un arbre ? ») : l'ordinateur la reconnaît et répond.
      const champ = h('input', { type: 'text', class: 'champ-question', placeholder: 'Ex. : Est-ce un arbre ?', 'aria-label': 'Ta question', autocomplete: 'off' });
      const demander = e => {
        e.preventDefault();
        const texte = champ.value.trim();
        if (!texte || finie) return;
        if (plusDeQuestions()) { sonQui('hum'); message.textContent = 'Plus de questions : il faut proposer une carte !'; return; }
        const r = comprendre(texte, paquet);
        if (!r) { sonQui('hum'); message.textContent = '🤔 Je n’ai pas compris cette question. Essaie avec d’autres mots, ou ouvre 💡 Idées de questions.'; return; }
        champ.value = '';
        poser(r.cle, r.inverse, texte.endsWith('?') ? texte : `${texte} ?`);
      };
      function proposition(c) {
        proposer = false; tuileProposer.classList.remove('actif');
        const numero = paquet.cartes.indexOf(c), dejaCouchee = retournees.has(c.nom), prise = c.nom === cachee.nom ? Anim.saisir(zone, numero) : null;
        if (c.nom === cachee.nom) {
          finie = true;
          const gain = Math.max(2, 10 - posees.length);
          if (coop) { if (posees.length <= MAX_QUESTIONS_COOP) reussies++; }
          else scores[qui] += gain;
          message.textContent = `🎉 Trouvé : ${cachee.nom} !${coop ? '' : ` ${joueurs.length > 1 ? joueurs[qui] : 'Tu'} gagne${joueurs.length > 1 ? '' : 's'} ${gain} points.`}`;
        } else {
          retournees.add(c.nom);
          message.textContent = `Non, ce n’est pas ${c.nom}.${joueurs.length > 1 && !coop ? ' Le tour passe.' : ''}`;
          if (!coop) tourSuivant();
          if (plusDeQuestions()) { finie = true; message.textContent += ` C’était : ${cachee.nom}.`; }
        }
        sonQui(c.nom === cachee.nom ? 'trouvee' : finie ? 'devoilee' : 'ratee');
        dessinerStatut(); dessinerGrille(); dessinerIdees(); majAQui();
        if (finie) vider(decor, scene(cachee));
        if (c.nom === cachee.nom) Anim.trouver(prise, zone);
        else { Anim.refuser(zone, numero, !dejaCouchee); if (finie) Anim.devoiler(zone); }
        if (finie) suite.replaceChildren(h('button', { type: 'button', class: 'bouton principal', onclick: () => { qui = joueurs.length > 1 ? manche % joueurs.length : 0; nouvelleManche(); } }, manche < manches ? 'Manche suivante →' : 'Voir le résultat'));
      }

      const tuile = (icone, texte, titre, onclick) => h('button', { type: 'button', class: 'tuile-qui', title: titre, onclick }, picto(icone), h('span', { class: 'texte-tuile sans-lignes' }, texte));
      const tuileProposer = tuile('proposer', 'Je propose une carte', 'Quand tu penses savoir : touche cette tuile, puis la carte', () => {
        if (finie) return;
        proposer = !proposer; sonQui(proposer ? 'prendre' : 'replier'); tuileProposer.classList.toggle('actif', proposer);
        message.textContent = proposer ? 'Touche la carte que tu proposes.' : '';
        dessinerGrille(); dessinerIdees();
        if (proposer) Anim.soulever(tuileProposer);
      });
      const tuileRetourner = tuile('retourner', 'Retourner pour moi', 'Aide : retourne les cartes qui ne correspondent plus aux réponses', () => {
        const avant = new Set(retournees);
        for (const c of paquet.cartes) if (posees.some(([k, vrai]) => repond(c, k) !== vrai)) retournees.add(c.nom);
        sonQui(retournees.size > avant.size ? 'cascade' : 'hum');
        dessinerGrille();
        Anim.basculerCartes(zone, paquet.cartes.flatMap((c, k) => (retournees.has(c.nom) && !avant.has(c.nom) ? [k] : [])));
      });
      const tuileIdees = tuile('idees', 'Idées de questions', 'Ouvrir ou fermer des idées de questions', () => {
        idees.hidden = !idees.hidden;
        sonQui(idees.hidden ? 'replier' : 'deplier');
        tuileIdees.classList.toggle('actif', !idees.hidden); tuileIdees.setAttribute('aria-expanded', String(!idees.hidden));
        if (!idees.hidden) Anim.deplier(idees);
      });
      tuileIdees.setAttribute('aria-expanded', 'false');

      vider(zone, statut,
        h('div', { class: 'carte jeu-qui papier-qui' },
          h('h3', { class: 'titre-qui' }, `Qui est-ce ? · ${paquet.nom}`),
          h('p', { class: 'consigne-qui' }, 'L’ordinateur a caché une carte. Pose une question (réponse oui ou non), puis touche les cartes qui ne correspondent plus pour les retourner. Quand tu penses savoir, propose une carte !'),
          decor, aQuiTexte, grille, message, suite,
          h('div', { class: 'tuiles-qui' }, tuileProposer, tuileRetourner, tuileIdees),
          idees,
          h('form', { class: 'poser-qui', onsubmit: demander },
            h('label', {}, '❓ Ta question : tape-la, l’ordinateur répond oui ou non'),
            h('div', { class: 'ligne-question' }, champ, h('button', { type: 'submit', class: 'bouton principal' }, 'Demander'))),
          historique));
      dessinerStatut(); dessinerGrille(); dessinerIdees(); majAQui();
      Anim.etaler(zone);
    }
    nouvelleManche();
  }
}

// La photo en grand, par-dessus le jeu : on ferme en touchant la photo, le bouton ✕ ou la touche Échap.
function agrandir(carte) {
  const fermer = () => { sonQui('replier'); Anim.eloigner(fenetre); };
  const fenetre = h('dialog', { class: 'grande-photo-qui', 'aria-label': carte.nom },
    h('button', { type: 'button', class: 'fermer-photo-qui', 'aria-label': 'Fermer', onclick: () => fermer() }, '✕'),
    h('img', { src: carte.image, alt: carte.nom, onclick: () => fermer() }),
    h('p', {}, carte.nom));
  fenetre.addEventListener('cancel', () => { sonQui('replier'); });   // touche Échap
  fenetre.addEventListener('close', () => fenetre.remove());
  fenetre.addEventListener('click', e => { if (e.target === fenetre) fermer(); });
  document.body.append(fenetre);
  fenetre.showModal();
  sonQui('loupe'); Anim.approcher(fenetre);
}

// Reconnaître une question tapée : on cherche les mots de chaque question du paquet (« arbre », « baies »…) ;
// les mots « contraires » (« arbuste », « caduc »…) inversent la réponse. Si deux questions sont aussi probables : pas de réponse.
const sansAccents = t => ` ${t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ')} `;
export function comprendre(texte, paquet) {
  const t = sansAccents(texte);
  const present = m => t.includes(` ${sansAccents(m).trim()}`);
  let meilleur = null, egalite = false;
  for (const [cle, { mots = [], inverse = [] }] of Object.entries(paquet.mots ?? {})) {
    const direct = mots.filter(present).length, contraire = inverse.filter(present).length;
    const score = Math.max(direct, contraire);
    if (!score) continue;
    if (!meilleur || score > meilleur.score) { meilleur = { cle, score, inverse: contraire >= direct }; egalite = false; }
    else if (score === meilleur.score) egalite = true;
  }
  return meilleur && !egalite ? meilleur : null;
}
