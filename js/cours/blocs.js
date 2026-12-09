// Le rendu des cours écrits avec les blocs de l'éditeur de l'Atelier (mêmes types, mêmes champs que
// atelier-paysage/app/shared/blocs/) et au style du « Modèle d'Anthony » (titres verts, encadrés et pictogrammes
// de son modèle Word). Un cours exporté de l'Atelier pourra donc s'afficher tel quel sur le site.
//
// Blocs reconnus : grand_titre, titre (niveau 1 = grande partie), texte, image_texte, encadre_modele,
// document_image, deux_colonnes, tableau, je_retiens, mode_operatoire, materiel, securite, saut_page, controle (voir page-cours.js).
// Blocs de la version Imagée (en plus de l'éditeur) : pictos, sequence, faire, correspondance (voir docs/ADAPTER LES COURS.md).
// Le texte riche (champ html) est écrit par le professeur : il est affiché tel quel.

import { icone } from './icones.js';
import { cadreLearningApps } from './learningapps.js';

const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Un peu de mise en forme dans les champs simples : **gras**, ==mot à trouver== (en rouge dans ses cours).
const ligne = s => e(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/==(.+?)==/g, '<span class="rep">$1</span>');

// Les encadrés d'Anthony (couleurs exactes de son modèle Word, reprises de l'Atelier : app/shared/encadres.js).
export const ENCADRES = {
  objectifs: { titre: 'Objectifs du chapitre :', bord: '#76923C', fond: '#FFFFFF', titreCouleur: '#76923C', style: 'plein', arrondi: true },
  activite: { titre: 'Activité !', bord: '#4F6228', fond: '#EBF5D6', fond2: '#C3E28A', titreCouleur: '#4F6228', style: 'double', picto: 'activite' },
  exercice: { titre: 'Exercice en ligne !', intro: 'Exerce-toi en ligne sur :', bord: '#007282', fond: '#FFFFFF', titreCouleur: '#007282', style: 'tirets', lien: true, picto: 'exercice' },
  rappel: { titre: 'Rappel :', bord: '#7030A0', fond: '#FFFFFF', titreCouleur: '#7030A0', style: 'tirets', arrondi: true, picto: 'rappel' },
  video: { titre: 'Arrêt vidéo !', intro: 'Avant d’aller plus loin, va visionner la vidéo suivante :', bord: '#8F5C1A', fond: '#FAF0E2', titreCouleur: '#000000', style: 'pointille', lien: true, picto: 'video' },
  podcast: { titre: 'Arrêt Podcast !', intro: 'Avant d’aller plus loin, va écouter le podcast suivant :', bord: '#922213', fond: '#FBE8E5', titreCouleur: '#000000', style: 'pointille', lien: true, picto: 'podcast' },
  plus_loin: { titre: 'Pour aller plus loin', intro: 'Va consulter le site suivant :', bord: '#7030A0', fond: '#F6F0FA', titreCouleur: '#000000', style: 'pointille', lien: true, picto: 'plus_loin' },
  securite: { titre: 'Point sécurité !', bord: '#007282', fond: '#F2F2F2', fond2: '#D9D9D9', titreCouleur: '#007282', style: 'tirets', picto: 'securite' },
  dev_durable: { titre: 'Parenthèse Développement Durable !', bord: '#4F6228', fond: '#FFFFFF', titreCouleur: '#4F6228', style: 'plein', picto: 'dev_durable' },
  question: { titre: 'Question', bord: '#C00000', fond: '#FFFFFF', titreCouleur: '#000000', style: 'tirets', arrondi: true, picto: 'question' },
  pensee: { titre: 'Pensée', bord: '#C00000', fond: '#FFFFFF', titreCouleur: '#000000', style: 'tirets', arrondi: true, picto: 'pensee' },
  attention: { titre: 'Attention', bord: '#FF0000', fond: '#FFFFFF', titreCouleur: '#FF0000', style: 'haut', picto: 'attention' },
  activite_pratique: { titre: 'Activité Pratique :', bord: '#FFC000', fond: '#FAF0D2', titreCouleur: '#000000', style: 'tirets', picto: 'activite_pratique' },
  reference: { titre: 'Référence du cours :', bord: '#2E75B6', fond: '#FFFFFF', titreCouleur: '#C42F1A', style: 'gauche', picto: 'reference' },
  fiche_revision: { titre: 'Fiche de révision', bord: '#3B5A16', fond: '#EBF5D6', titreCouleur: '#4F6228', style: 'double-cadre', centre: true },
  definition: { titre: 'Définition :', bord: '#2A5010', fond: '#F4F9EC', titreCouleur: '#2A5010', style: 'gauche' },
  a_retenir: { titre: 'À retenir', bord: '#2A5010', fond: '#EAF5D3', titreCouleur: '#2A5010', style: 'plein', arrondi: true },
};

export function encadre({ genre, titre, html = '', lien = '' }) {
  const g = ENCADRES[genre] ?? ENCADRES.activite;
  const picto = g.picto ? `<div class="enc-picto"><img src="images/pictos/${g.picto}.png" alt=""></div>` : '';
  const vars = `--bord:${g.bord};--fond:${g.fond};--fond2:${g.fond2 ?? g.fond};--titre:${g.titreCouleur}`;
  const lienHtml = g.lien ? `<div class="enc-intro">${e(g.intro ?? '')}</div>${lien ? `<a class="enc-lien" href="${e(lien)}" target="_blank" rel="noopener">${e(lien)}</a>` : ''}` : '';
  return `<div class="enc enc-${e(genre)} st-${g.style}${g.arrondi ? ' arrondi' : ''}${picto ? '' : ' sans-picto'}${g.centre ? ' centre' : ''}" style="${vars}">
    ${picto}<div class="enc-corps"><div class="enc-titre">${ligne(titre ?? g.titre)}</div>${lienHtml}<div class="enc-texte">${html}</div></div></div>${g.lien && lien ? cadreLearningApps(lien, titre ?? g.titre) : ''}`;
}

// Un pictogramme avec son mot (icône dessinée, ou image du cours).
const picto = x => `<figure class="picto">${x.image ? `<img src="${e(x.image)}" alt="">` : `<span class="picto-icone">${icone(x.icone)}</span>`}<figcaption class="picto-mot">${ligne(x.texte ?? '')}</figcaption></figure>`;

// Le partage gauche / droite en % (de 15 à 85), comme dans l'Atelier ; sinon la valeur par défaut.
export const partage = (v, defaut) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? Math.min(85, Math.max(15, Math.round(n))) : defaut; };

const liste = (titre, items, classe = '') => (items?.length ? `<div class="${classe}"><div class="sous-etiquette">${e(titre)}</div><ul>${items.map(x => `<li>${ligne(x)}</li>`).join('')}</ul></div>` : '');

// Un bloc → HTML. ctx = { numero (pour l'alternance des images), niveau }.
export function rendreBloc(b, ctx = {}) {
  switch (b.type) {
    case 'grand_titre': return `<div class="b-grand-titre"><h1>${ligne(b.texte)}</h1></div>`;
    case 'titre': {
      const n = Math.min(3, Math.max(1, Number(b.niveau) || 1));
      return `<div class="b-titre t${n}">${ctx.numeroTitre ? `<span class="num">${e(ctx.numeroTitre)}</span>` : ''}<h${n + 1}>${ligne(b.texte)}</h${n + 1}></div>`;
    }
    case 'texte': return `<div class="b-texte">${b.html ?? ''}</div>`;
    case 'image_texte': {
      const cote = b.cote === 'droite' || (b.cote !== 'gauche' && ctx.numero % 2 === 0) ? 'droite' : 'gauche';
      return `<div class="b-image-texte cote-${cote}" style="--l:${partage(b.largeur, 40)}%"><figure class="it-image"><img src="${e(b.image)}"${b.secours ? ` data-secours="${e(b.secours)}"` : ""} alt="${e(b.alt ?? b.legende ?? '')}">${b.legende ? `<figcaption>${ligne(b.legende)}</figcaption>` : ''}</figure><div class="it-texte">${b.html ?? ''}</div></div>`;
    }
    // Deux colonnes (idée 189) : html à gauche, html2 à droite ; largeur = part de la gauche ; trait, cadre.
    case 'deux_colonnes': return `<div class="b-deux-colonnes${b.trait !== false ? ' avec-trait' : ''}${b.cadre ? ' avec-cadre' : ''}" style="--l:${partage(b.largeur, 50)}%"><div class="dc-col">${b.html ?? ''}</div><div class="dc-col">${b.html2 ?? ''}</div></div>`;
    case 'encadre_modele': return encadre(b);
    case 'document_image': return `<figure class="b-image taille-${e(b.taille ?? 'moyenne')}">${b.titre ? `<div class="sous-etiquette">${ligne(b.titre)}</div>` : ''}<img src="${e(b.image)}"${b.secours ? ` data-secours="${e(b.secours)}"` : ""} alt="${e(b.alt ?? b.legende ?? '')}">${b.legende ? `<figcaption>${ligne(b.legende)}</figcaption>` : ''}${b.source ? `<div class="source">${e(b.source)}</div>` : ''}</figure>`;
    case 'tableau': {
      const [tete, ...lignes] = b.grille ?? [];
      const cellule = c => (String(c).startsWith('?') ? `<td class="a-remplir">${c.length > 1 ? `<span class="rep">${e(c.slice(1))}</span>` : ''}</td>` : `<td>${ligne(c)}</td>`);
      return `<div class="b-tableau">${b.titre ? `<div class="sous-etiquette">${ligne(b.titre)}</div>` : ''}${b.consigne ? `<p>${ligne(b.consigne)}</p>` : ''}<div class="defile"><table>${tete ? `<thead><tr>${tete.map(c => `<th>${ligne(c)}</th>`).join('')}</tr></thead>` : ''}<tbody>${lignes.map(l => `<tr>${l.map(cellule).join('')}</tr>`).join('')}</tbody></table></div></div>`;
    }
    case 'je_retiens': return `<div class="b-retiens"><div class="etiquette">Je retiens</div><p>${ligne(b.texte)}</p>${b.mots_cles?.length ? `<div class="mots">${b.mots_cles.map(m => `<span>${e(m)}</span>`).join('')}</div>` : ''}</div>`;
    case 'mode_operatoire': return `<div class="b-mode"><div class="etiquette">${e(b.titre || 'Mode opératoire')}</div><ol>${(b.etapes ?? []).map(x => `<li><span>${ligne(x.action)}</span>${x.point_cle ? `<span class="point-cle">${ligne(x.point_cle)}</span>` : ''}</li>`).join('')}</ol></div>`;
    case 'materiel': return `<div class="b-materiel"><div class="etiquette">Matériel</div><div class="colonnes">${liste('Outils', b.outils)}${liste('Machines', b.machines)}${liste('Matériaux', (b.materiaux ?? []).map(m => `${m.nom}${m.quantite ? ` : ${m.quantite} ${m.unite ?? ''}` : ''}`))}</div></div>`;
    case 'securite': return `<div class="b-securite"><div class="etiquette">Sécurité</div><div class="colonnes">${liste('Risques', b.risques)}${liste('EPI', b.epi)}${liste('Consignes', b.consignes)}${liste('Gestes interdits', b.gestes_interdits, 'interdit')}</div></div>`;
    case 'saut_page': return '';
    // ——— Version Imagée ———
    case 'pictos': return `${b.titre ? `<div class="sous-etiquette">${ligne(b.titre)}</div>` : ''}<div class="b-pictos">${(b.items ?? []).map(picto).join('')}</div>`;
    case 'sequence': return `<div class="b-sequence">${b.titre ? `<div class="sous-etiquette">${ligne(b.titre)}</div>` : ''}<ol>${(b.etapes ?? []).map((x, i) => `<li>${i ? '<span class="seq-fleche" aria-hidden="true">➜</span>' : ''}<span class="seq-num">${i + 1}</span>${picto(x)}</li>`).join('')}</ol></div>`;
    case 'faire': return `<div class="b-faire"><div class="faire-col oui"><div class="faire-titre">${icone('juste')}<span>Je fais</span></div>${(b.oui ?? []).map(picto).join('')}</div><div class="faire-col non"><div class="faire-titre">${icone('faux')}<span>Je ne fais pas</span></div>${(b.non ?? []).map(picto).join('')}</div></div>`;
    case 'correspondance': return `<div class="b-correspondance">${b.titre ? `<div class="sous-etiquette">${ligne(b.titre)}</div>` : ''}${(b.lignes ?? []).map(l => `<div class="corr-ligne">${picto(l.si)}<span class="corr-fleche" aria-hidden="true">➜</span>${picto(l.alors)}</div>`).join('')}</div>`;
    default: return '';
  }
}

// Le bloc tel qu'il doit être lu au niveau choisi (même principe que app/shared/niveaux.js de l'Atelier) :
// un bloc peut avoir « niveaux: { simplifie: {...}, image: {...} } » qui remplace certains de ses champs,
// et « seulement: ['simplifie', …] » pour n'apparaître qu'à certains niveaux.
// « masque_site » (idée 184) : bloc caché SUR LE SITE par le professeur — montré seulement sur la page « Vérifier un cours »
// (masques: true), grisé ; il reste dans le cours de l'Atelier (en classe, à l'impression).
export function blocPourNiveau(b, niveau, { masques = false } = {}) {
  if (b.masque_site && !masques) return null;
  if (b.seulement && !b.seulement.includes(niveau)) return null;
  const variante = niveau === 'image' ? (b.niveaux?.image ?? b.niveaux?.simplifie) : b.niveaux?.[niveau];
  if (variante?.cache) return null;                // { cache: true } : ce bloc n'existe pas à ce niveau
  if (variante) return { ...b, ...variante };
  // Pas de version écrite par le professeur (cours exporté de Word, par exemple) : une version automatique.
  if (b.type === 'texte' && (niveau === 'simplifie' || niveau === 'image') && typeof document !== 'undefined') {
    const html = niveau === 'image' ? imageAuto(b.html) : simplifieAuto(b.html);
    return html ? { ...b, html, auto: true } : null;
  }
  return b;
}

// Simplifié automatique : on garde l'essentiel (les phrases qui ont un mot important en rouge ou en gras, les listes
// courtes, les images) et on enlève les longues phrases sans mot important. Rien n'est réécrit.
function simplifieAuto(html) {
  const div = document.createElement('div'); div.innerHTML = html ?? '';
  for (const el of [...div.querySelectorAll('p')]) {
    const important = el.querySelector('.rep, b, strong, img');
    const mots = el.textContent.trim().split(/\s+/).length;
    if (!important && mots > 12) el.remove();
  }
  const reste = div.innerHTML.replace(/<p>\s*<\/p>/g, '').trim();
  return reste ? `${reste}<p class="note-auto">Version simplifiée automatique (l'essentiel du texte).</p>` : '';
}

// Imagé automatique : les images du passage en grand, puis les mots importants en étiquettes.
function imageAuto(html) {
  const div = document.createElement('div'); div.innerHTML = html ?? '';
  // Les petits pictogrammes décoratifs (moins de 100 px de large dans le Word) ne sont pas repris.
  const largeur = i => Number((String(i.getAttribute('style') ?? '').match(/width:\s*([\d.]+)px/) ?? [])[1] ?? i.getAttribute('width') ?? 999);
  const images = [...div.querySelectorAll('img')].filter(i => largeur(i) >= 100).map(i => `<figure class="picto image-auto"><img src="${e(i.getAttribute('src'))}" alt="${e(i.getAttribute('alt') ?? '')}"></figure>`);
  const mots = [...new Set([...div.querySelectorAll('.rep, b, strong')].map(x => x.textContent.trim().replace(/\s*:$/, '')).filter(t => t.length >= 2 && t.length <= 30 && !/^(autrement dit|exemple|attention|rappel|remarque)$/i.test(t)))].slice(0, 8);
  if (!images.length && !mots.length) return '';
  return `${images.length ? `<div class="b-pictos images-auto">${images.join('')}</div>` : ''}${mots.length ? `<div class="mots-auto">${mots.map(m => `<span>${e(m)}</span>`).join('')}</div>` : ''}<p class="note-auto">Version imagée automatique.</p>`;
}

// Découpe le cours en grandes parties : tout ce qui précède le premier titre de niveau 1 est l'introduction ;
// chaque titre de niveau 1 ouvre une partie, qui se termine par son bloc « controle » (l'exercice de compréhension).
export function decouper(blocs) {
  const intro = [], parties = [];
  for (const b of blocs ?? []) {
    if (b.type === 'titre' && String(b.niveau ?? '1') === '1') parties.push({ titre: b.texte, titreBloc: b, blocs: [], controle: null });
    else if (b.type === 'controle' && parties.length) { parties.at(-1).controle = b.exercice; parties.at(-1).controleBloc = b; }
    else (parties.length ? parties.at(-1).blocs : intro).push(b);
  }
  return { intro, parties };
}

// Le texte brut d'une partie (pour les propositions automatiques d'exercices et la recherche).
export const htmlDesBlocs = blocs => blocs.map(b => b.html ?? (b.texte ? `<p>${ligne(b.texte)}</p>` : '')).join('');
