// Petit outil commun pour fabriquer les éléments de la page : h('button', { class: 'bouton', onclick }, 'Texte').
export function h(balise, attributs = {}, ...enfants) {
  const el = document.createElement(balise);
  for (const [cle, valeur] of Object.entries(attributs ?? {})) {
    if (valeur == null || valeur === false) continue;
    if (cle === 'class') el.className = [valeur].flat(Infinity).filter(Boolean).join(' ');
    else if (cle === 'html') el.innerHTML = valeur;               // seulement pour le contenu écrit par le professeur
    else if (cle.startsWith('on') && typeof valeur === 'function') el.addEventListener(cle.slice(2), valeur);
    else if (cle in el && typeof valeur !== 'string') el[cle] = valeur;
    else el.setAttribute(cle, valeur === true ? '' : valeur);
  }
  ajouter(el, enfants);
  return el;
}

export function ajouter(el, enfants) {
  for (const e of [enfants].flat(Infinity)) {
    if (e == null || e === false) continue;
    el.append(e instanceof Node ? e : document.createTextNode(String(e)));
  }
  return el;
}

export function vider(el, ...enfants) { el.replaceChildren(); return ajouter(el, enfants); }

export const pourcent = (score, max) => (max ? Math.round((score / max) * 100) : 0);
