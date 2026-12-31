// Idée 321 (31/12/2026, demande d'Anthony) : dans les cours de reconnaissance (la serre), un bouton « 🔊 Écouter » à côté du
// nom de chaque végétal ; il lit seulement sa fiche (nom, nom latin, famille…). Reconnu à sa forme : un titre suivi d'une
// fiche qui contient « Nom latin : ». La voix et la vitesse restent celles de « ⚙️ Voix », en haut de la partie.
import { boutonEcouter } from './voix.js';

export function ecouterParVegetal(zone) {
  let n = 0;
  for (const titre of zone.querySelectorAll('.b-titre.t2, .b-titre.t3')) {
    const fiche = [];
    for (let s = titre.nextElementSibling; s && !s.matches('.b-titre, .b-retiens'); s = s.nextElementSibling) fiche.push(s);
    if (!fiche.some(x => /Nom latin\s*:/.test(x.textContent))) continue;
    // Les photos portent le nom de la plante : les lire le répéterait quatre fois.
    fiche.forEach(x => x.querySelectorAll('img').forEach(i => i.classList.add('voix-sauter')));
    const bouton = boutonEcouter([titre, ...fiche], { reglages: false });
    if (!bouton) return 0;
    bouton.classList.add('ecouter-vegetal');
    titre.append(bouton);
    n++;
  }
  return n;
}
