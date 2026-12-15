// MODE DÉMO (idée 218) — LA VIE DE L'ÉLÈVE FICTIVE : quelques semaines de travail inventées, écrites dans la mémoire à
// part de la démonstration (jamais dans celle d'un vrai élève), pour que le village, la forêt, la progression et le
// classement aient l'air habités. Rien de tout cela n'est réel ni envoyé.
const A = 'KP7M2H', B = 'TR4WZ9', C = 'BX3NQ6';
const COURS_LU = 'a571-les-materiels-manuels-et-leur-maintenanc';

export async function semer() {
  const m = localStorage;                                  // la mémoire à part (bac-a-sable.js)
  await motDePasseHerisson(m);
  if (m.getItem('demo.seme') === '1') return;
  const jour = n => { const d = new Date(); d.setDate(d.getDate() - n); d.setHours(10, 15, 0, 0); return d.toISOString(); };
  let k = 0;
  const id = () => `demo-${++k}`;
  const action = (n, x, code = A) => ({ id: id(), code, date: jour(n), ...x });
  const journal = [
    action(16, { type: 'lecture', cours: COURS_LU, partie: 1 }),
    action(16, { type: 'exercice', cours: COURS_LU, exercice: 'demo-ex-1', score: 4, max: 4, partie: 1 }),
    action(14, { type: 'lecture', cours: COURS_LU, partie: 2 }),
    action(14, { type: 'exercice', cours: COURS_LU, exercice: 'demo-ex-2', score: 5, max: 5, partie: 2 }),
    action(13, { type: 'leitner-seance', cartes: 6, justes: 5 }),
    action(11, { type: 'lecture', cours: COURS_LU, partie: 3 }),
    action(11, { type: 'exercice', cours: COURS_LU, exercice: 'demo-ex-3', score: 3, max: 4, partie: 3 }),
    action(10, { type: 'plantation', espece: 'chene', x: 4, y: 4, cout: 15 }),
    action(10, { type: 'plantation', espece: 'lavande', x: 3, y: 6, cout: 3 }),
    action(9, { type: 'exercice', cours: COURS_LU, exercice: 'demo-ex-4', score: 6, max: 6 }),
    action(8, { type: 'partie', jeu: 'memory', categorie: 'MP2', joueurs: [A, B], scores: [7, 5] }, A),
    action(7, { type: 'plantation', espece: 'buis', x: 6, y: 3, cout: 5 }),
    action(6, { type: 'leitner-seance', cartes: 5, justes: 5 }),
    action(5, { type: 'partie', jeu: 'duel', categorie: 'MP2', joueurs: [C, A], scores: [6, 8] }, C),
    action(4, { type: 'plantation', espece: 'troene', x: 5, y: 6, cout: 5 }),
    action(2, { type: 'exercice', cours: COURS_LU, exercice: 'demo-ex-5', score: 5, max: 5 }),
  ];
  m.setItem('site.journal', JSON.stringify(journal));
  // Beau temps au départ : la tempête (un document demandé par le professeur) n'arrive qu'à l'étape 3 de la visite.
  m.setItem('site.demandes', '[]');
  // Les visites guidées du site lui-même ne s'ouvrent pas toutes seules : c'est le guide de la démonstration qui explique.
  for (const espace of ['village', 'cours', 'jeux']) m.setItem(`site.visite.${espace}.${A}`, '1');
  m.setItem('demo.seme', '1');
}

// Pour la partie de Memory à deux (étape « Une partie de Memory ») : Hérisson rusé, élève fictif, tape son code et
// son mot de passe de démonstration « herisson ». Il n'existe que dans la mémoire à part de la démonstration.
async function motDePasseHerisson(m) {
  try {
    const mdp = JSON.parse(m.getItem('site.mdpLocal') || '{}');
    if (mdp[B]) return;
    const classe = await (await fetch('contenu/classe.json')).json();
    const octets = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${classe.sel ?? ''}:${B}:herisson`));
    mdp[B] = [...new Uint8Array(octets)].map(b => b.toString(16).padStart(2, '0')).join('');
    m.setItem('site.mdpLocal', JSON.stringify(mdp));
  } catch { /* sans lui, Mésange joue seule l'exemple */ }
}
