// Les arbres du contour (demande d'Anthony, 31/12/2026) : un décor planté tout autour de l'île, sans lien avec la forêt
// de l'élève (rien à acheter, rien à soigner). Chaque arbre a sa place dans la bande d'herbe, entre le bord de l'île et
// la forêt. Quand la forêt grandit, la bande se resserre : l'arbre est poussé vers le bord, il ne disparaît pas.
// Quand l'île s'allonge, d'autres arbres arrivent dans les angles : la densité reste à peu près la même.
const PAS = 2.8, ECART = 1.8, BORD = 0.55, PRES_FORET = 1.15;
// Des espèces simples seulement (demande d'Anthony, 31/12/2026) : celles que tout élève a dès le départ. Les rares restent à découvrir.
const GRANDS = ['chene', 'hetre', 'bouleau', 'pin', 'sapin'];
const PETITS = ['buis', 'troene', 'fusain'];
const hasard = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

function distanceAuChemin(x, y, [ax, ay, bx, by]) {
  const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
}

// N : taille de l'île ; F0, F1 : début et fin de la forêt ; places : coins hauts des bâtiments (3 × 3) ;
// chemins : [x1, y1, x2, y2] ; mare : { x, y, r } ; degager : la place du terrain de pétanque, sans arbre derrière ni
// autour (demande d'Anthony, 01/01/2027 : c'était brouillon). Rend [{ cle, espece, stade, x, y }], toujours les mêmes.
export function arbresDuContour({ N, F0, F1, places, chemins, mare, degager = null }) {
  const poses = [], M = N / 2, bande = Math.max(0, F0 - PRES_FORET - BORD);
  const libre = (x, y, grand) => x >= BORD && y >= BORD && x <= N - BORD && y <= N - BORD
    && !(x > F0 - PRES_FORET && x < F1 + PRES_FORET && y > F0 - PRES_FORET && y < F1 + PRES_FORET)
    && chemins.every(c => distanceAuChemin(x, y, c) > 0.95)
    && Math.hypot((x - mare.x) / 1.2, (y - mare.y) / 0.8) > mare.r + 0.55
    && !(x + y > mare.x + mare.y && x + y < mare.x + mare.y + (grand ? 5 : 3) && Math.abs((x - y) - (mare.x - mare.y)) < 2.4)      // la mare reste visible
    && !(degager && x + y < degager.x + degager.y + 4 && Math.abs((x - y) - (degager.x - degager.y)) < 4.2)
    && places.every(p => {
      if (x > p.x - 0.55 && x < p.x + 3.55 && y > p.y - 0.55 && y < p.y + 3.55) return false;
      // Jamais devant une façade : un bâtiment reste toujours visible et touchable.
      const devant = x + y - (p.x + p.y + 3), cote = Math.abs((x - y) - (p.x - p.y));
      return !(devant > 0 && devant < (grand ? 6 : 3.6) && cote < 2.7);
    })
    && poses.every(a => Math.hypot(a.x - x, a.y - y) >= ECART);
  const demi = Math.floor((M - BORD) / PAS);
  for (const rang of [0, 1]) for (let k = 0; k <= demi; k++) for (const i of k ? [k, -k] : [0]) for (let cote = 0; cote < 4; cote++) {
    const cle = `${cote}:${rang}:${i}`, g = cote * 977 + rang * 389 + i * 31 + 500;
    const long = M + (i + (rang ? 0.5 : 0) + (hasard(g) - 0.5) * 0.55) * PAS;
    const prof = BORD + bande * (rang ? 0.55 + hasard(g + 1) * 0.45 : hasard(g + 1) * 0.42);
    // Devant la forêt (les deux côtés du bas), les grands arbres restent loin d'elle : ils cacheraient les cases.
    const voulu = hasard(g + 2) < 0.68;
    // Place prise ? On décale l'arbre petit à petit, le long du bord puis vers le bord.
    for (const [dl, dp] of [[0, 0], [0.5, 0], [-0.5, 0], [0, -0.6], [0.9, 0], [-0.9, 0], [0.5, -0.6], [-0.5, -0.6], [0, 0.6]]) {
      const l = long + dl, p = Math.max(BORD, Math.min(BORD + bande, prof + dp));
      const [x, y] = cote === 0 ? [l, p] : cote === 1 ? [N - p, l] : cote === 2 ? [l, N - p] : [p, l];
      const devantForet = (x > F1 || y > F1) && Math.max(x, y) - F1 < 2.6;
      const grand = voulu && !devantForet;
      if (!libre(x, y, grand)) continue;
      const liste = grand ? GRANDS : PETITS;
      poses.push({ cle, espece: liste[Math.floor(hasard(g + 3) * liste.length)], stade: grand ? (hasard(g + 4) < 0.45 ? 1 : 2) : 1, x, y });
      break;
    }
  }
  return poses;
}
