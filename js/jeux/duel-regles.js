// Les règles du duel de questions qui ne touchent pas à la page (testées dans tests/duel.test.mjs).
//
// À deux, CHACUN SUR SON ORDINATEUR (demande d'Anthony, 01/01/2027) : la même question arrive aux deux joueurs en même
// temps ; la bonne réponse LA PLUS RAPIDE gagne le point. Une réponse met jusqu'à 2 secondes à arriver chez l'autre : on
// compare donc les temps mesurés sur chaque ordinateur (ms), pas l'ordre d'arrivée. La question est finie quand chacun a
// répondu, ou ne peut plus gagner (temps écoulé, ou l'autre a déjà répondu juste plus vite).
export const DUREES = [20, 30, 45];   // les temps proposés, en secondes (et « Sans chrono »)
export const dureeValable = s => s === 0 || DUREES.includes(s);

export const nouvelleManche = () => ({ faits: [null, null], close: false });

// Note ce qu'a fait le joueur « qui » (0 ou 1) : { juste, ms, i } ou { tard: true }. Une seule fois par question.
export function noterFait(manche, qui, fait) {
  if (manche.close || (qui !== 0 && qui !== 1) || manche.faits[qui]) return false;
  manche.faits[qui] = fait;
  if (manche.faits.every(Boolean)) manche.close = true;
  return true;
}
// Le joueur « qui », qui cherche depuis ms, peut-il encore gagner le point ?
export function peutEncoreGagner(manche, qui, ms) {
  const autre = manche.faits[1 - qui];
  return !manche.close && !manche.faits[qui] && !(autre?.juste && autre.ms <= ms);
}
// Qui gagne le point : 0, 1, ou null (personne n'a juste, ou égalité parfaite).
export function gagnantManche(manche) {
  const [a, b] = manche.faits.map(f => (f?.juste ? f.ms : Infinity));
  return a === b ? null : a < b ? 0 : 1;
}

// La bataille est tirée au hasard, jamais choisie (Anthony, 01/01/2027). En ligne, la même pour tous (graine du salon) ;
// sur un seul ordinateur, jamais deux fois la même de suite.
let derniere = null;
export function tirerBataille(noms, hasard, { enLigne = false } = {}) {
  const possibles = enLigne ? noms : noms.filter(n => n !== derniere);
  return (derniere = possibles[Math.floor(hasard() * possibles.length)]);
}
