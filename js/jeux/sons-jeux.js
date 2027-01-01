// Les PETITS SONS DES JEUX (idée 335, demande d'Anthony du 01/01/2027) : des bruits courts et doux qui accompagnent les
// actions (lancement, carte retournée, dé, bonne réponse, feu d'artifice…), pour rendre les jeux plus vivants sans
// jamais prendre le dessus. Fabriqués par le navigateur : aucun fichier, rien sur Internet.
// Ils passent par jouerSon (musique.js) : ils suivent donc la case « Sons » et le volume de l'élève, et se taisent en
// mode calme. La musique ne baisse pas pendant ces sons : ils sont trop courts.
let jouerSon = null;
if (typeof document !== 'undefined') import('../musique.js').then(m => { jouerSon = m.jouerSon ?? null; }).catch(() => {});

let bruit = null;   // le souffle (bruit blanc) qui sert aux cartes, aux feuilles et au feu d'artifice
function souffleDe(ctx) {
  if (bruit?.sampleRate === ctx.sampleRate) return bruit;
  bruit = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = bruit.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return bruit;
}
// Les deux outils : une note (qui peut glisser de f à f2) et un souffle filtré. t : secondes après le départ.
export function outils(ctx, sortie) {
  const depart = ctx.currentTime + 0.02;
  const enveloppe = (t, duree, force, attaque) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(force, t + attaque); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    g.connect(sortie); return g;
  };
  return {
    note(t, f, duree, force, { f2 = f, forme = 'sine', attaque = 0.008 } = {}) {
      const t0 = depart + t, o = ctx.createOscillator();
      o.type = forme; o.frequency.setValueAtTime(f, t0); if (f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, t0 + duree);
      o.connect(enveloppe(t0, duree, force, attaque)); o.start(t0); o.stop(t0 + duree + 0.02);
    },
    souffle(t, duree, force, f, { f2 = f, type = 'bandpass', attaque = 0.01, q = 0.8 } = {}) {
      const t0 = depart + t, s = ctx.createBufferSource(), filtre = ctx.createBiquadFilter();
      s.buffer = souffleDe(ctx); s.loop = true; filtre.type = type; filtre.Q.value = q;
      filtre.frequency.setValueAtTime(f, t0); if (f2 !== f) filtre.frequency.exponentialRampToValueAtTime(f2, t0 + duree);
      s.connect(filtre); filtre.connect(enveloppe(t0, duree, force, attaque)); s.start(t0, Math.random() * 0.5); s.stop(t0 + duree + 0.02);
    },
  };
}

// Chaque son : sa durée (en secondes) et sa recette. Exporté pour pouvoir mesurer les niveaux (essai).
export const RECETTES = {
  // « C'est parti ! » : trois notes qui montent, sur un léger souffle.
  lancement: [0.75, o => { o.souffle(0, 0.4, 0.05, 500, { f2: 2200, attaque: 0.2 }); [392, 523, 659].forEach((f, i) => o.note(0.05 + i * 0.1, f, 0.42, 0.11, { forme: 'triangle' })); }],
  // L'annonce s'efface : un souffle qui s'en va, une petite note.
  disparait: [0.35, o => { o.souffle(0, 0.28, 0.07, 1800, { f2: 450, attaque: 0.04 }); o.note(0.02, 660, 0.2, 0.05, { f2: 880 }); }],
  // Un clic sur un bouton, et un choix qu'on fait (les mêmes dans tous les jeux, demande d'Anthony du 01/01/2027).
  clic: [0.1, o => { o.souffle(0, 0.03, 0.05, 2400, { attaque: 0.002, q: 2 }); o.note(0, 620, 0.06, 0.05, { f2: 470, attaque: 0.003 }); }],
  choix: [0.22, o => { o.note(0, 523, 0.1, 0.06, { forme: 'triangle', attaque: 0.004 }); o.note(0.06, 698, 0.14, 0.06, { forme: 'triangle', attaque: 0.004 }); }],
  // Une carte qu'on retourne : un froissement et un petit claquement de carton.
  carte: [0.2, o => { o.souffle(0, 0.11, 0.16, 1300, { f2: 3200, attaque: 0.03 }); o.note(0.08, 240, 0.06, 0.1, { f2: 150, attaque: 0.003 }); }],
  juste: [0.55, o => { o.note(0, 659, 0.3, 0.09, { forme: 'triangle' }); o.note(0.1, 880, 0.42, 0.09, { forme: 'triangle' }); }],
  petit: [0.3, o => o.note(0, 784, 0.24, 0.08, { forme: 'triangle' })],
  // Faux : deux notes graves et rondes, jamais moqueuses.
  faux: [0.45, o => { o.note(0, 294, 0.22, 0.1); o.note(0.13, 247, 0.28, 0.1); }],
  feuille: [0.35, o => { o.souffle(0, 0.3, 0.08, 2600, { f2: 900, attaque: 0.05 }); o.note(0.02, 262, 0.2, 0.06, { f2: 196 }); }],
  tour: [0.75, o => { o.note(0.35, 523, 0.2, 0.06); o.note(0.45, 784, 0.28, 0.06); }],
  pas: [0.12, o => o.note(0, 520, 0.07, 0.07, { f2: 380, attaque: 0.003 })],
  // Le dé : quelques chocs de plus en plus espacés, pendant qu'il tourne.
  de: [0.85, o => [0, 0.09, 0.2, 0.34, 0.52, 0.7].forEach((t, i) => { o.souffle(t, 0.05, 0.12 - i * 0.012, 1500 - i * 120, { attaque: 0.002, q: 2 }); o.note(t, 300 - i * 15, 0.05, 0.07, { f2: 180, attaque: 0.002 }); })],
  fin: [1.2, o => [523, 659, 784, 1047].forEach((f, i) => o.note(i * 0.12, f, 0.6, 0.075, { forme: 'triangle' }))],
};
// Une fusée : un sifflement à peine audible, un « pouf » étouffé, puis quelques étincelles.
export function recetteFeu(eclats, montee) {
  return o => eclats.forEach((t, k) => {
    o.note(Math.max(0, t - montee), 480, montee, 0.018, { f2: 1250, attaque: montee * 0.6 });
    o.souffle(t, 0.5, 0.17, 700, { f2: 160, type: 'lowpass', attaque: 0.006 });
    for (let i = 0; i < 5; i++) o.note(t + 0.1 + i * 0.07 + Math.random() * 0.03, 1900 + ((i * 7 + k * 3) % 5) * 260, 0.12, 0.014, { attaque: 0.003 });
  });
}

const jouer = (duree, recette) => { try { return jouerSon?.((ctx, sortie) => recette(outils(ctx, sortie)), duree, { baisserMusique: false }) ?? null; } catch { return null; } };
// jouerRecette([durée, recette]) : pour les sons propres à un jeu, rangés dans son fichier « <jeu>-sons.js ».
export const jouerRecette = ([duree, recette]) => jouer(duree, recette);
// son('carte') : joue le petit son ; un nom inconnu ne fait rien.
export function son(nom) { const r = RECETTES[nom]; return r ? jouer(...r) : null; }
// Les éclats du feu d'artifice, aux moments où ils se voient (en ms). Renvoie de quoi les couper, ou null.
export function sonFeu(eclats, montee) {
  if (!eclats.length) return null;
  return jouer(Math.max(...eclats) / 1000 + 0.8, recetteFeu(eclats.map(e => e / 1000), montee / 1000));
}
