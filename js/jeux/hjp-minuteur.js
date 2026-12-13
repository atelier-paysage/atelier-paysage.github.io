// Le MINUTEUR de l'Horti’Jardi Poursuit (Anthony, 13/12/2026) : 60 secondes pour répondre (20 en manche de rattrapage).
// Si, sur les 14 derniers jours, plus d'une réponse sur quatre dépasse le temps (sur au moins 30 questions de la classe),
// le site prévient le professeur par mail (même script que les commentaires, docs/ALERTE PAR MAIL.md), une fois par
// jour au plus depuis un même ordinateur. Rien de personnel ne part : seulement le mot « minuteur ».
import * as D from '../donnees.js';
import { lireParties, rangerMinuteur } from '../en-commun.js';

export const TEMPS_QUESTION = 60, TEMPS_RAPIDE = 20;
const JOURS = 14, MINIMUM = 30, SEUIL = 0.25;

export function tropDeRetards(resultats, maintenant = Date.now()) {
  const depuis = maintenant - JOURS * 86400000;
  let questions = 0, depasses = 0;
  for (const r of resultats ?? []) {
    if (r?.type !== 'minuteur' || !(Date.parse(r.date) >= depuis)) continue;
    questions += Number(r.questions) || 0; depasses += Number(r.depasses) || 0;
  }
  return { questions, depasses, alerte: questions >= MINIMUM && depasses / questions > SEUIL };
}

export async function signalerMinuteur({ questions, depasses }) {
  if (!questions || D.lectureSeule()) return;
  await rangerMinuteur({ questions, depasses }).catch(() => false);
  const lus = await lireParties().catch(() => null);
  if (!lus || !tropDeRetards(lus).alerte) return;
  const jour = new Date().toISOString().slice(0, 10);
  if (localStorage.getItem('site.hjp.alerteMinuteur') === jour) return;
  const reglage = await D.lireJSON('en-ligne.json').catch(() => ({}));
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(reglage.alerte ?? '')) return;
  localStorage.setItem('site.hjp.alerteMinuteur', jour);
  fetch(reglage.alerte, { method: 'POST', mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ genre: 'minuteur', page: '' }) }).catch(() => {});
}
