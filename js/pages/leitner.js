// « Ma boîte à réviser » : la boîte de Leitner de l'élève (voir jeu/leitner.js).
// En haut, les 5 boîtes (combien de cartes dans chacune, quand elles reviennent) ; puis la séance du jour, carte par
// carte. Boîtes 1-2 : on reconnaît la bonne réponse parmi des choix. Boîtes 3 à 5 : on la cherche d'abord dans sa
// tête, puis on regarde les choix (rappel plus difficile = mémoire plus solide). Correction tout de suite, toujours.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import * as L from '../jeu/leitner.js';
import { melanger } from '../exercices/outils.js';
import { annoncer } from '../jeu/annonce.js';
import { titreQuestion } from '../contester.js';

const COULEURS = { 0: '#e8e4d8', 1: '#f3d2c4', 2: '#f6e3b0', 3: '#dfeab8', 4: '#c4e2b4', 5: '#9fd08f' };

export async function afficher(main) {
  const code = D.codeConnecte();

  async function accueil() {
    const cartes = await L.maBoite(code);
    const parBoite = n => cartes.filter(c => c.boite === n).length;
    const seance = L.cartesDeLaSeance(cartes);
    const prochaine = cartes.filter(c => !c.nouvelle && !c.aRevoir).sort((a, b) => a.dans - b.dans)[0];
    const nouvellesEnAttente = cartes.filter(c => c.nouvelle && !c.aRevoir).length;
    vider(main,
      h('a', { class: 'retour', href: '#/' }, '← Retour au village'),
      h('header', { class: 'entete-leitner' },
        h('h1', {}, '🗃️ Ma boîte à réviser'),
        h('p', {}, 'Une carte réussie monte d’une boîte et revient plus tard. Une carte ratée retourne dans la boîte 1 : on la revoit demain. Le but : amener toutes tes cartes dans la boîte 5.')),
      h('div', { class: 'boites-leitner', role: 'list', 'aria-label': 'Mes 5 boîtes' },
        [1, 2, 3, 4, 5].map(n => h('div', { class: 'boite-leitner', role: 'listitem', style: `--teinte:${COULEURS[n]}` },
          h('div', { class: 'tiroir', 'aria-hidden': 'true' }, Array.from({ length: Math.min(6, parBoite(n)) }, (_, i) => h('span', { class: 'fiche', style: `--i:${i}` }))),
          h('strong', {}, `Boîte ${n}`), h('span', { class: 'nombre' }, `${parBoite(n)} carte${parBoite(n) > 1 ? 's' : ''}`),
          h('span', { class: 'doux petit' }, L.NOMS_BOITES[n])))),
      cartes.length === 0
        ? h('section', { class: 'carte' }, h('p', {}, 'Ta boîte est encore vide. Commence un cours (lis une partie ou fais un exercice) : ses cartes arriveront ici.'),
          h('a', { class: 'bouton principal', href: '#/' }, 'Aller aux cours'))
        : seance.length
          ? h('section', { class: 'carte seance-leitner' },
            h('h2', {}, `Aujourd’hui : ${seance.length} carte${seance.length > 1 ? 's' : ''} à revoir`),
            h('p', { class: 'doux' }, 'Environ 5 minutes. Réfléchis bien avant de répondre : se tromper fait partie de l’apprentissage.'),
            h('button', { type: 'button', class: 'bouton principal large', onclick: () => seanceDuJour(seance) }, '▶️ Commencer'))
          : h('section', { class: 'carte seance-leitner fini' },
            h('h2', {}, '🌙 Rien à revoir aujourd’hui'),
            h('p', {}, prochaine ? `Prochaine carte à revoir dans ${prochaine.dans} jour${prochaine.dans > 1 ? 's' : ''}.` : 'Toutes tes cartes sont rangées.'),
            nouvellesEnAttente ? h('p', { class: 'doux' }, `${nouvellesEnAttente} nouvelle${nouvellesEnAttente > 1 ? 's' : ''} carte${nouvellesEnAttente > 1 ? 's' : ''} arriveront demain (10 par jour au plus).`) : null),
      h('p', { class: 'doux petit astuce-sommeil' }, '💤 Réviser 5 minutes le soir, puis dormir : pendant le sommeil, ton cerveau range ce que tu as appris.'));
  }

  function seanceDuJour(seance) {
    let n = 0, justes = 0;
    const montees = [];
    function carteSuivante() {
      if (n >= seance.length) return bilan();
      const carte = seance[n];
      const choix = melanger([carte.reponse, ...melanger(carte.autres).slice(0, carte.vraiFaux ? 1 : 2)]);
      const zoneChoix = h('div', { class: 'reponses-duel' });
      const retour = h('div', { class: 'retour-leitner', role: 'status', 'aria-live': 'polite' });
      const montrerChoix = () => vider(zoneChoix, choix.map(texte => h('button', { type: 'button', class: 'reponse-duel', onclick: e => repondre(texte, e.currentTarget) }, texte)));
      function repondre(texte, bouton) {
        const juste = texte === carte.reponse;
        zoneChoix.querySelectorAll('button').forEach(b => { b.disabled = true; if (b.textContent === carte.reponse) b.classList.add('bonne'); });
        if (!juste) bouton.classList.add('fausse');
        const boite = L.repondre(carte, juste);
        if (juste) { justes++; if (boite > Math.max(1, carte.boite)) montees.push(boite); }
        vider(retour,
          h('p', { class: juste ? 'juste' : 'faux' }, juste ? `✓ Bien joué ! La carte monte en boîte ${boite} : elle reviendra ${L.NOMS_BOITES[boite]}.` : `✗ Pas encore. La bonne réponse : « ${carte.reponse} ». La carte retourne en boîte 1 : on la revoit demain.`),
          carte.explication ? h('p', { class: 'doux' }, carte.explication) : null,
          h('button', { type: 'button', class: 'bouton principal', onclick: () => { n++; carteSuivante(); } }, n + 1 < seance.length ? 'Carte suivante →' : 'Voir mon bilan'));
        retour.querySelector('button').focus();
      }
      // Boîtes 3 à 5 : chercher d'abord la réponse dans sa tête, ensuite seulement voir les choix.
      const rappelLibre = carte.boite >= 3 && !carte.vraiFaux;
      vider(main,
        h('div', { class: 'statut-jeu' }, h('span', { class: 'message' }, `Carte ${n + 1} / ${seance.length}`), h('span', { class: 'joueur' }, carte.nouvelle ? '✨ Nouvelle carte' : `Boîte ${carte.boite}`)),
        h('section', { class: 'carte fiche-leitner', style: `--teinte:${COULEURS[carte.boite]}` },
          h('p', { class: 'doux petit' }, carte.coursTitre),
          titreQuestion({ ...carte, choix: [carte.reponse, ...(carte.autres ?? [])], bonne: 0, chapitre: carte.cours === 'jeux' ? null : carte.cours }, { lieu: 'boite-memoire' }, 'h2'),
          rappelLibre ? h('p', { class: 'consigne-rappel' }, '🤔 Cherche la réponse dans ta tête, puis regarde les choix.') : null,
          zoneChoix, retour),
        h('button', { type: 'button', class: 'retour lien', onclick: accueil }, '← Arrêter la séance (les cartes déjà faites sont rangées)'));
      if (rappelLibre) vider(zoneChoix, h('button', { type: 'button', class: 'bouton secondaire', onclick: montrerChoix }, '💡 J’ai ma réponse en tête : voir les choix'));
      else montrerChoix();
    }
    function bilan() {
      D.noterAction({ type: 'leitner-seance', cartes: seance.length, justes });
      const total = seance.length;
      vider(main,
        h('section', { class: 'carte bilan-leitner' },
          h('h1', {}, justes === total ? '🌟 Séance parfaite !' : '✅ Séance terminée'),
          h('p', { class: 'score-final' }, `${justes} / ${total} cartes réussies`),
          montees.includes(5) ? h('p', {}, `🏆 ${montees.filter(b => b === 5).length} carte${montees.filter(b => b === 5).length > 1 ? 's' : ''} dans la boîte 5 : c'est acquis !`) : null,
          h('p', { class: 'doux' }, justes < total ? 'Les cartes ratées reviendront demain : c’est en les revoyant qu’on les retient.' : 'Tes cartes reviendront de plus en plus rarement : ta mémoire les garde.'),
          h('p', { class: 'doux petit' }, '💤 Ce soir, en dormant, ton cerveau va ranger tout ça.'),
          h('div', { class: 'actions-village' },
            h('button', { type: 'button', class: 'bouton principal', onclick: accueil }, 'Voir ma boîte'),
            h('a', { class: 'bouton secondaire', href: '#/' }, 'Retour au village'))));
      annoncer('+1 🍃 pour ta séance de révision');
    }
    carteSuivante();
  }

  await accueil();
}
