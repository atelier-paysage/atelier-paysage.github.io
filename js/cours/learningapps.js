// Les exercices LearningApps d'Anthony (encadrés « Exercice en ligne ! » de ses cours) intégrés dans la page,
// avec le code d'intégration officiel de LearningApps :
//   <iframe src="https://learningapps.org/watch?app=NUMÉRO" style="border:0px;width:100%;height:500px" allowfullscreen…>
// Le numéro est repris du lien (learningapps.org/view28362999, learningapps.org/28362999, watch?app=…, watch?v=…).
// Ces exercices ont besoin d'Internet : sans connexion, un message remplace l'exercice (le reste du cours marche).
// Seul LearningApps est autorisé dans la page (politique de sécurité de index.html : frame-src).

export function adresseIntegration(lien) {
  const t = String(lien ?? '');
  if (!/^https?:\/\/(www\.)?learningapps\.org\//i.test(t)) return null;
  const app = t.match(/[?&]app=(\d+)/) ?? t.match(/learningapps\.org\/(?:view)?(\d{4,})/i);
  if (app) return `https://learningapps.org/watch?app=${app[1]}`;
  const v = t.match(/[?&](?:v|id)=([a-z0-9]+)/i);
  return v ? `https://learningapps.org/watch?v=${v[1]}` : null;
}

export function cadreLearningApps(lien, titre = 'Exercice LearningApps') {
  const src = adresseIntegration(lien);
  if (!src) return '';
  const e = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  return `<div class="learningapps" data-src="${e(src)}" data-lien="${e(lien)}" data-titre="${e(titre)}"></div>`;
}

// Après l'affichage : crée les cadres (seulement avec Internet), et intègre aussi les liens LearningApps écrits
// dans le texte du cours (hors encadrés).
export function activerLearningApps(zone) {
  for (const a of zone.querySelectorAll('a[href*="learningapps.org"]')) {
    if (a.closest('.enc-exercice, .learningapps')) continue;
    const html = cadreLearningApps(a.href);
    if (html) (a.closest('p, li') ?? a).insertAdjacentHTML('afterend', html);
  }
  for (const d of zone.querySelectorAll('.learningapps:not(.pret)')) {
    d.classList.add('pret');
    const ouvrir = `<a class="la-ouvrir" href="${d.dataset.lien}" target="_blank" rel="noopener">Ouvrir l'exercice dans une nouvelle page ↗</a>`;
    if (!navigator.onLine) {
      d.innerHTML = `<p class="la-hors-ligne">📶 Cet exercice LearningApps a besoin d'Internet. Reviens-y quand tu es connecté.</p>`;
      continue;
    }
    d.innerHTML = `<iframe src="${d.dataset.src}" title="${d.dataset.titre}" loading="lazy" style="border:0px;width:100%;height:500px" allowfullscreen="true" webkitallowfullscreen="true" mozallowfullscreen="true"></iframe>${ouvrir}`;
  }
}
