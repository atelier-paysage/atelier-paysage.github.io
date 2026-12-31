// La musique du site (idée d'Anthony, 23/11/2026) : une ambiance lo-fi calme, composée par le navigateur lui-même
// (synthèse sonore Web Audio : aucun fichier téléchargé, rien n'est envoyé sur Internet).
//  - Un morceau = 4 parties de 16 mesures (environ 3 min 30 avant de recommencer), toujours le même pour un thème ;
//  - le thème change avec la saison et les fêtes : printemps, été, automne, hiver, Noël, Nouvel an, Saint-Valentin,
//    Pâques, Fête de la musique, Halloween (tonalité, tempo, instruments, petits bruitages) ;
//  - un bouton 🎵 (en haut à droite) : couper, remettre, régler le volume. Le choix est retenu dans ce navigateur.
// Les navigateurs n'autorisent le son qu'après un premier geste de l'élève : la musique démarre au premier clic.

// ——— Les thèmes ———
const THEMES = {
  printemps:  { nom: 'Printemps', icone: '🌸', bpm: 76, tonique: 62, mode: 'majeur', lead: 'flute', batterie: 0.7, extra: 'oiseaux',
    parties: [[0, 5, 3, 4], [5, 3, 0, 4], [3, 4, 2, 5], [0, 3, 4, 4]] },
  ete:        { nom: 'Été', icone: '☀️', bpm: 84, tonique: 64, mode: 'majeur', lead: 'marimba', batterie: 0.9, extra: 'grillons',
    parties: [[0, 4, 5, 3], [0, 4, 3, 4], [5, 4, 3, 4], [0, 4, 5, 3]] },
  automne:    { nom: 'Automne', icone: '🍂', bpm: 70, tonique: 57, mode: 'dorien', lead: 'rhodes', batterie: 0.75, extra: 'pluie',
    parties: [[0, 3, 6, 2], [5, 3, 0, 4], [0, 3, 6, 2], [3, 4, 0, 0]] },
  hiver:      { nom: 'Hiver', icone: '❄️', bpm: 66, tonique: 60, mode: 'majeur', lead: 'cloches', batterie: 0.45, extra: 'vent',
    parties: [[0, 5, 3, 4], [3, 0, 5, 4], [5, 3, 0, 4], [3, 4, 0, 0]] },
  noel:       { nom: 'Noël', icone: '🎄', bpm: 72, tonique: 65, mode: 'majeur', lead: 'cloches', batterie: 0.55, extra: 'grelots',
    parties: [[0, 3, 4, 0], [5, 3, 4, 4], [0, 3, 4, 0], [3, 4, 0, 0]] },
  nouvel_an:  { nom: 'Nouvel an', icone: '🎆', bpm: 82, tonique: 62, mode: 'majeur', lead: 'boite', batterie: 0.85, extra: 'etincelles',
    parties: [[0, 4, 5, 3], [3, 4, 0, 5], [0, 4, 5, 3], [3, 4, 0, 0]] },
  valentin:   { nom: 'Saint-Valentin', icone: '💖', bpm: 68, tonique: 65, mode: 'majeur', lead: 'boite', batterie: 0.5, extra: null,
    parties: [[0, 2, 3, 4], [5, 2, 3, 4], [0, 2, 3, 4], [3, 4, 0, 0]] },
  paques:     { nom: 'Pâques', icone: '🐣', bpm: 80, tonique: 67, mode: 'majeur', lead: 'marimba', batterie: 0.7, extra: 'oiseaux',
    parties: [[0, 3, 4, 0], [0, 5, 3, 4], [3, 4, 0, 5], [3, 4, 0, 0]] },
  musique:    { nom: 'Fête de la musique', icone: '🎸', bpm: 88, tonique: 64, mode: 'majeur', lead: 'guitare', batterie: 1, extra: null,
    parties: [[0, 4, 5, 3], [0, 4, 5, 3], [3, 4, 5, 4], [0, 4, 5, 3]] },
  halloween:  { nom: 'Halloween', icone: '🎃', bpm: 66, tonique: 57, mode: 'mineur', lead: 'theremine', batterie: 0.55, extra: 'hibou',
    parties: [[0, 5, 6, 4], [0, 3, 5, 4], [0, 5, 6, 4], [3, 4, 0, 0]] },
};
const MODES = { majeur: [0, 2, 4, 5, 7, 9, 11], mineur: [0, 2, 3, 5, 7, 8, 10], dorien: [0, 2, 3, 5, 7, 9, 10] };

// Pâques (algorithme de Meeus) : le dimanche, pour choisir la semaine du thème.
function paques(annee) {
  const a = annee % 19, b = Math.floor(annee / 100), c = annee % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mois = Math.floor((h + l - 7 * m + 114) / 31), jour = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(annee, mois - 1, jour);
}
export function themeDuJour(date = new Date()) {
  const m = date.getMonth() + 1, j = date.getDate(), md = m * 100 + j;
  if (md >= 1231 || md <= 102) return 'nouvel_an';
  if (md >= 1201) return 'noel';
  if (md >= 207 && md <= 214) return 'valentin';
  const p = paques(date.getFullYear()), ecart = (date - p) / 86400000;
  if (ecart >= -7 && ecart <= 1) return 'paques';
  if (md >= 618 && md <= 621) return 'musique';
  if (md >= 1024 && md <= 1031) return 'halloween';
  if (md >= 320 && md < 621) return 'printemps';
  if (md >= 621 && md < 923) return 'ete';
  if (md >= 923 && md < 1221) return 'automne';
  return 'hiver';
}

// ——— Les préférences de l'élève ———
const CLE = 'site.musique';
const lirePref = () => { try { return { active: true, volume: 0.35, ...JSON.parse(localStorage.getItem(CLE) ?? '{}') }; } catch { return { active: true, volume: 0.35 }; } };
const ecrirePref = p => { try { localStorage.setItem(CLE, JSON.stringify(p)); } catch { /* rien */ } };

// ——— Le moteur ———
let ctx = null, maitre = null, filtre = null, bruitBuffer = null, minuteur = null, crepitement = null;
let pref = lirePref(), themeCle = themeDuJour(), pas = 0, tempsPas = 0;
const mtof = n => 440 * 2 ** ((n - 69) / 12);
function alea(graine) { let a = graine >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function preparer() {
  if (ctx) return;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  maitre = ctx.createGain(); maitre.gain.value = pref.volume;
  const comp = ctx.createDynamicsCompressor();
  filtre = ctx.createBiquadFilter(); filtre.type = 'lowpass'; filtre.frequency.value = 3200; filtre.Q.value = 0.4;   // le son « lo-fi », un peu étouffé
  filtre.connect(comp); comp.connect(maitre); maitre.connect(ctx.destination);
  bruitBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = bruitBuffer.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // Le crépitement du vinyle : un souffle très doux et quelques craquements.
  const cr = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), c = cr.getChannelData(0);
  for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * 0.012 + (Math.random() < 0.0004 ? (Math.random() - 0.5) * 0.5 : 0);
  crepitement = ctx.createBufferSource(); crepitement.buffer = cr; crepitement.loop = true;
  const g = ctx.createGain(); g.gain.value = 0.2; crepitement.connect(g); g.connect(filtre); crepitement.start();
}

// Une note : enveloppe (attaque, chute) sur un ou plusieurs oscillateurs.
function voix(t, freq, duree, vol, { formes = [['sine', 1, 1]], attaque = 0.01, chute = duree, vibrato = 0, coupe = null } = {}) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attaque);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attaque + chute);
  let sortie = g;
  if (coupe) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(coupe, t); f.frequency.exponentialRampToValueAtTime(Math.max(200, coupe / 4), t + chute); g.connect(f); sortie = f; }
  sortie.connect(filtre);
  for (const [forme, rapport, part] of formes) {
    const o = ctx.createOscillator(); o.type = forme; o.frequency.value = freq * rapport;
    const go = ctx.createGain(); go.gain.value = part; o.connect(go); go.connect(g);
    if (vibrato) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5.2; lg.gain.value = freq * vibrato; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + attaque + chute + 0.1); }
    o.detune.value = (Math.random() - 0.5) * 8;                   // un peu « désaccordé », comme une vieille cassette
    o.start(t); o.stop(t + attaque + chute + 0.1);
  }
}
const INSTRUMENTS = {
  rhodes: (t, f, d, v) => voix(t, f, d, v, { formes: [['sine', 1, 1], ['sine', 2, 0.25], ['triangle', 1, 0.15]], attaque: 0.012, chute: d * 1.4 }),
  cloches: (t, f, d, v) => voix(t, f, d, v * 0.8, { formes: [['sine', 1, 1], ['sine', 2.76, 0.35], ['sine', 5.4, 0.1]], attaque: 0.004, chute: 1.8 }),
  boite: (t, f, d, v) => voix(t, f * 2, d, v * 0.6, { formes: [['sine', 1, 1], ['sine', 4, 0.2]], attaque: 0.003, chute: 1.1 }),
  marimba: (t, f, d, v) => voix(t, f, d, v, { formes: [['sine', 1, 1], ['sine', 4, 0.15]], attaque: 0.004, chute: 0.45 }),
  flute: (t, f, d, v) => voix(t, f, d, v * 0.7, { formes: [['sine', 1, 1], ['triangle', 2, 0.08]], attaque: 0.07, chute: d * 1.1, vibrato: 0.004 }),
  guitare: (t, f, d, v) => voix(t, f, d, v * 0.7, { formes: [['sawtooth', 1, 0.6], ['triangle', 1, 0.5]], attaque: 0.004, chute: 0.6, coupe: 2600 }),
  theremine: (t, f, d, v) => voix(t, f, d, v * 0.55, { formes: [['sine', 1, 1]], attaque: 0.12, chute: d * 1.3, vibrato: 0.012 }),
};
function percussion(t, sorte, vol) {
  if (sorte === 'kick') {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(g); g.connect(filtre); o.start(t); o.stop(t + 0.32);
    return;
  }
  const s = ctx.createBufferSource(); s.buffer = bruitBuffer;
  const f = ctx.createBiquadFilter(), g = ctx.createGain();
  const reglages = { snare: ['bandpass', 1800, 0.16], hat: ['highpass', 7000, 0.05], grelot: ['highpass', 9000, 0.09], shaker: ['highpass', 6000, 0.07] }[sorte];
  f.type = reglages[0]; f.frequency.value = reglages[1];
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + reglages[2]);
  s.connect(f); f.connect(g); g.connect(filtre);
  s.start(t, Math.random()); s.stop(t + reglages[2] + 0.02);
}
// Les petits bruitages de saison (rares, très doux).
function bruitage(t, sorte, r) {
  if (sorte === 'oiseaux' && r() < 0.18) for (let k = 0; k < 3; k++) { const o = ctx.createOscillator(), g = ctx.createGain(), t0 = t + k * 0.11, f0 = 2600 + r() * 900;
    o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f0 * 1.4, t0 + 0.07); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.025, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.09); o.connect(g); g.connect(filtre); o.start(t0); o.stop(t0 + 0.1); }
  if (sorte === 'grillons' && r() < 0.25) for (let k = 0; k < 6; k++) voix(t + k * 0.06, 4400, 0.02, 0.012, { attaque: 0.003, chute: 0.03 });
  if (sorte === 'hibou' && r() < 0.08) { voix(t, 392, 0.25, 0.05, { attaque: 0.06, chute: 0.25 }); voix(t + 0.45, 330, 0.4, 0.05, { attaque: 0.06, chute: 0.4 }); }
  if (sorte === 'etincelles' && r() < 0.2) for (let k = 0; k < 4; k++) voix(t + k * 0.07, 2000 + r() * 2000, 0.05, 0.015, { attaque: 0.002, chute: 0.15 });
  if ((sorte === 'vent' || sorte === 'pluie') && r() < 0.12) {
    const s = ctx.createBufferSource(); s.buffer = bruitBuffer; const f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = sorte === 'vent' ? 'bandpass' : 'highpass'; f.frequency.value = sorte === 'vent' ? 500 : 4000; f.Q.value = 0.7;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(sorte === 'vent' ? 0.05 : 0.02, t + 1.5); g.gain.exponentialRampToValueAtTime(0.0001, t + 4);
    s.connect(f); f.connect(g); g.connect(filtre); s.start(t, Math.random()); s.stop(t + 4.1);
  }
}

// ——— La composition (toujours la même pour un thème) ———
// 4 parties × 16 mesures × 8 croches. Chaque partie : 4 accords de 2 mesures, joués 2 fois (la mélodie change).
const MESURES = 16, CROCHES = 8, TOTAL = 4 * MESURES * CROCHES;
function jouerPas(t, n) {
  const th = THEMES[themeCle], gamme = MODES[th.mode];
  const partie = Math.floor(n / (MESURES * CROCHES)), dansPartie = n % (MESURES * CROCHES);
  const mesure = Math.floor(dansPartie / CROCHES), croche = dansPartie % CROCHES;
  const degre = th.parties[partie][Math.floor(mesure / 2) % 4];
  const note = (deg, octave) => th.tonique + 12 * octave + gamme[((deg % 7) + 7) % 7] + 12 * Math.floor(deg / 7);
  const r = alea(themeCle.length * 1000 + partie * 97 + mesure * 13 + croche);
  const croche8 = 60 / th.bpm / 2;
  // L'accord (piano électrique) : au premier temps, et un rappel plus doux sur le « et » du 3e temps.
  if (croche === 0 || croche === 5) for (const k of [0, 2, 4, 6]) INSTRUMENTS.rhodes(t + k * 0.012, mtof(note(degre + k, 0)), croche8 * 4, croche === 0 ? 0.06 : 0.035);
  // La basse : la fondamentale au 1er temps, la quinte au 3e.
  if (croche === 0 || croche === 4) voix(t, mtof(note(degre + (croche === 4 ? 4 : 0), -1)), croche8 * 3, 0.1, { formes: [['triangle', 1, 1], ['sawtooth', 1, 0.25], ['sine', 2, 0.3]], attaque: 0.01, chute: croche8 * 3, coupe: 1400 });
  // La mélodie : pentatonique, plus ou moins dense selon la partie ; on la laisse respirer (silences).
  const densite = [0.38, 0.22, 0.45, 0.3][partie] * (mesure < 2 && partie === 0 ? 0 : 1);
  if (r() < densite) {
    const penta = [0, 1, 2, 4, 5];
    const hauteur = penta[Math.floor(r() * 5)] + (r() < 0.5 ? 7 : 0) + (partie === 2 ? 2 : 0);
    INSTRUMENTS[th.lead](t + (croche % 2 ? croche8 * 0.12 : 0), mtof(note(hauteur, 1)), croche8 * (r() < 0.3 ? 3 : 1.5), 0.11);
  }
  // La batterie, douce et un peu « chaloupée » (swing) ; elle se tait au début et pendant la 2e partie à moitié.
  const b = th.batterie * ((partie === 0 && mesure < 4) || (partie === 1 && mesure >= 8 && mesure < 12) ? 0 : 1);
  if (b > 0) {
    const swing = croche % 2 ? croche8 * 0.18 : 0;
    if (croche === 0 || (croche === 3 && r() < 0.5) || croche === 5) percussion(t, 'kick', 0.32 * b);
    if (croche === 2 || croche === 6) percussion(t, 'snare', 0.06 * b);
    percussion(t + swing, 'hat', (croche % 2 ? 0.012 : 0.02) * b);
    if (th.extra === 'grelots') percussion(t + swing, 'grelot', 0.03 * b);
    if (themeCle === 'ete') percussion(t + swing, 'shaker', 0.02);
  }
  if (th.extra && croche === 0) bruitage(t, th.extra, r);
}

function boucle() {
  if (!ctx) return;
  const th = THEMES[themeCle], croche8 = 60 / th.bpm / 2;
  while (tempsPas < ctx.currentTime + 0.25) {
    jouerPas(tempsPas, pas);
    pas = (pas + 1) % TOTAL;
    tempsPas += croche8;
  }
}
function demarrer() {
  if (document.documentElement.dataset.calme === 'oui') return;     // mode calme : pas de musique
  preparer();
  if (ctx.state === 'suspended') ctx.resume();
  if (minuteur) return;
  tempsPas = ctx.currentTime + 0.1;
  minuteur = setInterval(boucle, 60);
  maitre.gain.setTargetAtTime(pref.volume, ctx.currentTime, 0.4);
}
function arreter() {
  if (!ctx) return;
  maitre.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.3);
  clearInterval(minuteur); minuteur = null;
  setTimeout(() => { if (!minuteur) ctx.suspend(); }, 1200);
}

// Un son court du site (bâtiment acheté…), au volume choisi par l'élève ; la musique baisse pendant ce temps.
// Rien si l'élève a coupé la musique, ou en mode calme. bruiter(ctx, sortie) → une fonction qui coupe le son.
export function jouerSon(bruiter, duree) {
  if (!pref.active || !(pref.volume > 0) || document.documentElement.dataset.calme === 'oui') return null;
  try {
    preparer(); if (ctx.state === 'suspended') ctx.resume();
    const sortie = ctx.createGain(); sortie.gain.value = Math.min(1, pref.volume * 1.8); sortie.connect(ctx.destination);
    const musique = v => { if (minuteur) maitre.gain.setTargetAtTime(v, ctx.currentTime, 0.25); };
    musique(pref.volume * 0.35);
    bruiter(ctx, sortie);
    let fini = false;
    const couper = () => { if (fini) return; fini = true; sortie.disconnect(); musique(pref.volume); };
    setTimeout(couper, duree * 1000 + 300);
    return couper;
  } catch { return null; }
}

// ——— Le bouton 🎵 (sur toutes les pages des élèves) ———
export function installerMusique() {
  if (document.querySelector('.bouton-musique')) return;
  const th = () => THEMES[themeCle];
  const bouton = document.createElement('button');
  bouton.type = 'button'; bouton.className = 'bouton-musique';
  const panneau = document.createElement('div');
  panneau.className = 'panneau-musique'; panneau.hidden = true;
  const majBouton = () => { bouton.textContent = pref.active && pref.volume > 0 ? '🎵' : '🔇'; bouton.setAttribute('aria-label', pref.active ? 'Musique : réglages' : 'Musique coupée : réglages'); };
  panneau.innerHTML = `<strong>${th().icone} Musique : ${th().nom}</strong>
    <label class="ligne-son"><input type="checkbox" class="son-actif"> Musique</label>
    <label class="ligne-son">🔈 <input type="range" class="son-volume" min="0" max="1" step="0.05" aria-label="Volume de la musique"> 🔊</label>
    <span class="doux petit">Une ambiance calme qui change avec les saisons et les fêtes.</span>`;
  const actif = panneau.querySelector('.son-actif'), volume = panneau.querySelector('.son-volume');
  actif.checked = pref.active; volume.value = pref.volume;
  actif.addEventListener('change', () => { pref.active = actif.checked; ecrirePref(pref); majBouton(); if (pref.active) demarrer(); else arreter(); });
  volume.addEventListener('input', () => { pref.volume = Number(volume.value); ecrirePref(pref); majBouton(); if (maitre) maitre.gain.setTargetAtTime(pref.volume, ctx.currentTime, 0.1); if (pref.active && pref.volume > 0) demarrer(); });
  // La molette de la souris sur le curseur : monte ou baisse le volume (demande d'Anthony, 26/11).
  volume.addEventListener('wheel', e => {
    e.preventDefault(); e.stopPropagation();
    volume.value = Math.min(1, Math.max(0, Number(volume.value) + (e.deltaY < 0 ? 0.05 : -0.05))).toFixed(2);
    volume.dispatchEvent(new Event('input'));
  }, { passive: false });
  bouton.addEventListener('click', e => { e.stopPropagation(); panneau.hidden = !panneau.hidden; });
  document.addEventListener('click', e => { if (!panneau.hidden && !panneau.contains(e.target)) panneau.hidden = true; });
  majBouton();
  (document.querySelector('.bande-reglages') ?? document.body).prepend(bouton);      // dans la bande des réglages (⚙️)
  document.body.append(panneau);
  // Le son ne peut démarrer qu'après un premier geste : au premier clic ou à la première touche, si la musique est active.
  const premierGeste = () => { if (pref.active && pref.volume > 0) demarrer(); };
  addEventListener('pointerdown', premierGeste, { once: true });
  addEventListener('keydown', premierGeste, { once: true });
}
export const THEMES_MUSIQUE = THEMES;
// Mode calme : la musique s'arrête ; elle reprend quand on le quitte (si elle était active).
addEventListener('site:affichage', e => { if (e.detail?.calme) arreter(); else if (pref.active && pref.volume > 0 && ctx) demarrer(); });
