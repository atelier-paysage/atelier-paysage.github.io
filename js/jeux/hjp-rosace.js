// La ROSACE de l'Horti’Jardi Poursuit (13/12/2026) : elle remplace le camembert. Une fleur, un pétale par chapitre ;
// chaque pétale se remplit en morceaux, du cœur vers l'extérieur (3 morceaux en partie classique, 1 en partie éclair).
// neuf : le chapitre du morceau tout juste gagné ; son pétale se pose doucement (css : hjp-petale).
export function rosace(themes, remplis, taille = 44, parts = 3, neuf = null) {
  const n = themes.length, R = 22, r0 = 6.5;
  const ecart = Math.min(40, 150 / n);   // demi-largeur d'un pétale, en degrés
  let s = '';
  themes.forEach((t, i) => {
    const a = (i / n) * 360 - 90;
    for (let k = 0; k < parts; k++) {
      const r1 = r0 + ((R - r0) * k) / parts, r2 = r0 + ((R - r0) * (k + 1)) / parts - 0.8;
      const w1 = ecart * (1 - 0.35 * (k / parts)), w2 = ecart * (1 - 0.35 * ((k + 1) / parts)) * (k === parts - 1 ? 0.55 : 0.95);
      const pt = (r, d) => `${(r * Math.cos(((a + d) * Math.PI) / 180)).toFixed(2)} ${(r * Math.sin(((a + d) * Math.PI) / 180)).toFixed(2)}`;
      const plein = (remplis[t.id] ?? 0) > k;
      const pose = plein && neuf === t.id && k === remplis[t.id] - 1;
      s += `<path${pose ? ' class="hjp-petale"' : ''} d="M${pt(r1, -w1)} A${r1} ${r1} 0 0 1 ${pt(r1, w1)} L${pt(r2, w2)} A${r2} ${r2} 0 0 0 ${pt(r2, -w2)} Z" fill="${plein ? t.couleur : 'var(--hjp-vide, #e6dcc2)'}" stroke="#fff" stroke-width=".8"/>`;
    }
  });
  return `<svg viewBox="-24 -24 48 48" width="${taille}" height="${taille}" aria-hidden="true">${s}<circle r="${r0 - 0.6}" fill="var(--hjp-coeur, #f1dc9c)" stroke="var(--hjp-or, #c9a44c)"/></svg>`;
}
