// La règle d'empilement du village (demande d'Anthony, 31/12/2026) : en haut de l'écran, chaque bloc commence
// SOUS le précédent. Les blocs se suivent dans « .haut-village » ; ici, on mesure seulement l'en-tête et les compteurs,
// pour que tout le reste se décale quand ils grandissent (petit écran, texte agrandi, passage à la ligne).
// La mise en page est à la fin de css/telephone.css.
let veille = null;

export function empiler(haut) {
  veille?.disconnect();
  const entete = document.getElementById('entete') ?? document.querySelector('.entete'), compteurs = haut.querySelector('.compteurs'), barre = document.querySelector('.hud-bas'), zoom = document.querySelector('.commandes-vue'), racine = document.documentElement.style;
  const mesurer = () => {
    if (!haut.isConnected) { veille?.disconnect(); return; }
    if (entete) {
      const e = entete.getBoundingClientRect();
      racine.setProperty('--entete-bas', `${Math.ceil(e.bottom)}px`);
      racine.setProperty('--entete-large', `${Math.ceil(document.documentElement.clientWidth - e.left)}px`);
    }
    if (barre) racine.setProperty('--barre-haut', `${Math.ceil(document.documentElement.clientHeight - barre.getBoundingClientRect().top)}px`);
    racine.setProperty('--compteurs-bas', `${Math.ceil(compteurs.getBoundingClientRect().bottom)}px`);
    // Vraiment pas la place (petit écran et grand texte) : la proposition d'agrandir attend, le message passe d'abord.
    haut.classList.remove('serre');
    if (barre && haut.children.length > 1 && [...haut.children].at(-1).getBoundingClientRect().bottom > barre.getBoundingClientRect().top - 4) haut.classList.add('serre');
    // Un message descend jusqu'aux boutons du zoom : ils s'effacent le temps du message.
    const z = zoom?.getBoundingClientRect();
    zoom?.classList.toggle('cede', [...haut.children].some(m => { const r = m.getBoundingClientRect(); return r.right > z.left && r.bottom > z.top - 4; }));
  };
  veille = new ResizeObserver(mesurer);
  for (const bloc of [entete, haut, compteurs, barre, document.documentElement]) if (bloc) veille.observe(bloc);
  mesurer(); mesurer();      // la 2e fois : les compteurs ont pris leur place sous l'en-tête
}
