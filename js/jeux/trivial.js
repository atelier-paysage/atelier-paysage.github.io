// Le « Horti’Jardi Poursuit » (d'après le Trivial Poursuit papier d'Anthony) : les thèmes de ses cartes
// (contenu/trivial.json) + un thème « Le cours choisi » (les QCM du module ou du cours choisi au terrain de pétanque).
// À chaque tour, le dé des couleurs choisit un thème. La question s'affiche avec le nombre de réponses attendues ;
// le joueur répond à voix haute (ou l'écrit), puis on montre la réponse et le GROUPE valide (seul : on est honnête !).
// Une bonne réponse donne la part de camembert du thème (ou 1 point si on l'a déjà) et on rejoue (3 fois de suite au plus).
//   - compétition : le premier qui a toutes les parts gagne ; sinon, après 8 tours, le plus de parts ;
//   - coopération : l'équipe remplit UN camembert commun en 14 questions au plus.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { melanger } from './paquet.js';

const TOURS_MAX = 8, QUESTIONS_COOP = 14, SERIE_MAX = 3;

function camembert(themes, parts, taille = 64) {
  const n = themes.length, r = 28;
  const parts_svg = themes.map((t, i) => {
    const a1 = (i / n) * Math.PI * 2 - Math.PI / 2, a2 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2;
    const x1 = 32 + r * Math.cos(a1), y1 = 32 + r * Math.sin(a1), x2 = 32 + r * Math.cos(a2), y2 = 32 + r * Math.sin(a2);
    return `<path d="M32 32 L${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 ${n <= 2 ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${parts.has(t.id) ? t.couleur : '#ece8de'}" stroke="#fff" stroke-width="2"/>`;
  }).join('');
  return `<svg viewBox="0 0 64 64" width="${taille}" height="${taille}" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#fff" stroke="#c9b48a" stroke-width="2"/>${parts_svg}</svg>`;
}

export async function jouer(zone, { paquet, joueurs, fin, coop = false }) {
  const { themes: themesFichier } = await D.lireJSON('trivial.json');
  // Le thème du cours choisi : ses QCM (corrigés automatiquement).
  const qcm = (paquet?.questions ?? []).map(q => ({ question: q.question, choix: q.choix, bonne: q.bonne, nb: 1, reponse: q.choix[q.bonne] }));
  const themes = [...themesFichier.map(t => ({ ...t, questions: melanger(t.questions) })),
    ...(qcm.length >= 3 ? [{ id: 'cours', nom: 'Le cours choisi', icone: '📚', couleur: '#2a9d8f', questions: melanger(qcm) }] : [])].slice(0, 6);
  const idx = new Map(themes.map(t => [t.id, 0]));
  const prochaineQuestion = t => { const i = idx.get(t.id); idx.set(t.id, i + 1); return t.questions[i % t.questions.length]; };
  const parts = coop ? [new Set()] : joueurs.map(() => new Set());
  const points = joueurs.map(() => 0);
  let qui = 0, tour = 1, serie = 0, posees = 0, gagnant = null;
  const partsDe = i => parts[coop ? 0 : i];

  function finPartie() {
    if (coop) { fin(joueurs.map(() => parts[0].size), { gagne: parts[0].size === themes.length, detail: `${parts[0].size} part${parts[0].size > 1 ? 's' : ''} sur ${themes.length}` }); return; }
    fin(joueurs.map((j, i) => parts[i].size * 10 + points[i]), {});
  }
  function suivant(rejouer) {
    if (gagnant != null || (coop && (parts[0].size === themes.length || posees >= QUESTIONS_COOP))) { finPartie(); return; }
    if (!rejouer) { serie = 0; qui = (qui + 1) % joueurs.length; if (qui === 0) tour++; }
    if (!coop && tour > TOURS_MAX) { finPartie(); return; }
    tourDeJeu();
  }

  function tourDeJeu() {
    const faireLegende = () => h('div', { class: 'legende-trivial' }, (coop ? [0] : joueurs.map((_, i) => i)).map(i => h('div', { class: ['joueur-trivial', !coop && i === qui && 'a-toi'] },
      h('span', { html: camembert(themes, partsDe(i), 46) }), h('span', {}, coop ? 'L’équipe' : joueurs[i]), !coop && points[i] ? h('span', { class: 'doux petit' }, `+${points[i]}`) : null)));
    const de = h('div', { class: 'de-couleur', 'aria-hidden': 'true' }, '🎨');
    const action = h('div', { class: 'action-trivial' });
    vider(zone,
      h('div', { class: 'statut-jeu' }, h('span', { class: 'message' }, coop ? `Questions : ${posees} / ${QUESTIONS_COOP}` : `Tour ${tour} / ${TOURS_MAX}`)),
      faireLegende(),
      h('div', { class: 'carte trivial' },
        h('div', { class: 'themes-trivial' }, themes.map(t => h('span', { class: 'theme-trivial', style: `--c:${t.couleur}` }, `${t.icone} ${t.nom}`))),
        action));
    vider(action, h('p', { class: 'a-qui' }, joueurs.length > 1 ? `À ${joueurs[qui]} de jouer${coop ? ' (pour l’équipe)' : ''}` : 'À toi'), de,
      h('button', { type: 'button', class: 'bouton principal', onclick: e => {
        e.currentTarget.disabled = true;
        let k = 0;
        const t = themes[Math.floor(Math.random() * themes.length)];
        const anim = setInterval(() => {
          const x = themes[k % themes.length]; de.style.background = x.couleur; de.textContent = x.icone; k++;
          if (k > 9) { clearInterval(anim); de.style.background = t.couleur; de.textContent = t.icone; poser(t); }
        }, 70);
      } }, '🎲 Lancer le dé des thèmes'));

    function poser(t) {
      posees++;
      const q = prochaineQuestion(t);
      const reponseDonnee = h('input', { type: 'text', class: 'champ-trivial', placeholder: 'Ta réponse (facultatif : tu peux répondre à voix haute)', 'aria-label': 'Ta réponse' });
      const zoneReponse = h('div', { class: 'zone-reponse-trivial' });
      const valider = juste => {
        const avait = partsDe(qui).has(t.id);
        if (juste) { if (avait) points[qui]++; else partsDe(qui).add(t.id); serie++; }
        const toutes = partsDe(qui).size === themes.length;
        if (toutes && !coop) gagnant = qui;
        zone.querySelector('.legende-trivial')?.replaceWith(faireLegende());   // la part apparaît tout de suite
        vider(zoneReponse, h('p', { class: 'retour-question' },
          juste ? (avait ? `Bravo ! (+1 point, la part ${t.nom} était déjà gagnée)` : `🧀 Bravo ! ${coop ? 'L’équipe gagne' : `${joueurs.length > 1 ? joueurs[qui] : 'Tu'} gagne${joueurs.length > 1 ? '' : 's'}`} la part « ${t.nom} ».`) : 'Pas tout à fait… À la prochaine !',
          toutes && !coop ? ` 🏆 Camembert complet !` : ''),
          h('button', { type: 'button', class: 'bouton principal', onclick: () => suivant(juste && serie < SERIE_MAX && !toutes) }, juste && serie < SERIE_MAX ? 'Rejouer →' : 'Joueur suivant →'));
      };
      const bloc = h('div', { class: 'question-trivial', style: `--c:${t.couleur}` },
        h('p', { class: 'theme-question' }, `${t.icone} ${t.nom}`),
        h('h3', {}, q.question),
        h('p', { class: 'nb-reponses' }, `${q.nb} réponse${q.nb > 1 ? 's' : ''} attendue${q.nb > 1 ? 's' : ''}`));
      if (q.choix) {                       // QCM du cours : corrigé tout seul
        const ordre = melanger(q.choix.map((texte, i) => ({ texte, bonne: i === q.bonne })));
        const boutons = ordre.map(o => h('button', { type: 'button', class: 'reponse-duel', onclick: () => {
          boutons.forEach((b, i) => { b.disabled = true; if (ordre[i].bonne) b.classList.add('bonne'); });
          if (!o.bonne) boutons[ordre.indexOf(o)].classList.add('fausse');
          valider(o.bonne);
        } }, o.texte));
        vider(action, bloc, h('div', { class: 'reponses-duel' }, boutons), zoneReponse);
      } else {
        vider(zoneReponse, h('button', { type: 'button', class: 'bouton secondaire', onclick: () => {
          vider(zoneReponse, h('p', { class: 'reponse-trivial' }, h('strong', {}, 'Réponse : '), q.reponse),
            h('p', { class: 'doux petit' }, joueurs.length > 1 ? 'Le groupe décide : la réponse était-elle juste ?' : 'Sois honnête : ta réponse était-elle juste ?'),
            h('div', { class: 'actions-village' },
              h('button', { type: 'button', class: 'bouton principal', onclick: () => valider(true) }, '✓ C’était juste'),
              h('button', { type: 'button', class: 'bouton secondaire', onclick: () => valider(false) }, '✗ Pas tout à fait')));
        } }, '👀 Voir la réponse'));
        vider(action, bloc, reponseDonnee, zoneReponse);
        reponseDonnee.focus();
      }
    }
  }
  tourDeJeu();
}
