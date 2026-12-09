// « Créer un exercice » : le modèle d'Anthony. On choisit un type, on écrit l'exercice en texte simple,
// l'aperçu se joue tout de suite, puis on enregistre le fichier (.json) chez soi. Aucun site extérieur.
import { h, vider } from '../dom.js';
import * as D from '../donnees.js';
import { TYPES } from '../exercices/moteur.js';
import { AIDE, texteVersDonnees, donneesVersTexte } from '../exercices/format-texte.js';
import { lecteur } from './exercice.js';

const identifiant = titre => String(titre || 'exercice').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'exercice';

export async function afficher(main) {
  let type = 'paires';
  const champ = (id, libelle, el) => h('div', { class: 'champ' }, h('label', { for: id }, libelle), el);
  const titre = h('input', { id: 'c-titre', type: 'text', placeholder: 'Ex. : Les mots du métier' });
  const consigne = h('input', { id: 'c-consigne', type: 'text', placeholder: 'Ex. : Relie chaque mot à sa définition.' });
  const capacite = h('input', { id: 'c-capacite', type: 'text', placeholder: 'Ex. : C5.2', size: 8 });
  const mode = h('select', { id: 'c-mode' }, h('option', { value: 'liste' }, 'L\'élève choisit le mot dans une liste'), h('option', { value: 'saisie' }, 'L\'élève écrit le mot'));
  const champMode = champ('c-mode', 'Trous', mode);
  // Vrai ou faux justifié (idée 84, 09/12/2026) : l'élève explique aussi pourquoi.
  const justifier = h('input', { id: 'c-justifier', type: 'checkbox' });
  const champJustifier = h('div', { class: 'champ champ-case' }, h('label', { for: 'c-justifier' }, justifier, ' L\'élève doit justifier (écrire pourquoi)'));
  const texte = h('textarea', { id: 'c-texte', rows: 10, spellcheck: 'true' });
  const regle = h('p', { class: 'regle' });
  const erreurs = h('ul', { class: 'erreurs', role: 'alert' });
  const apercu = h('div', { class: 'apercu' });
  const sortie = h('p', { class: 'doux petit', role: 'status' });

  // Les exercices existants, pour partir d'un modèle.
  const cours = await D.tousLesCours();
  const existants = (await Promise.all(cours.flatMap(c => c.exercices.map(D.exercice)))).filter(e => TYPES[e.type]);
  const depart = h('select', { id: 'c-depart', onchange: () => {
    const e = existants.find(x => x.id === depart.value);
    if (!e) return;
    choisirType(e.type, false);
    titre.value = e.titre; consigne.value = e.consigne ?? ''; capacite.value = e.capacite ?? '';
    if (e.type === 'trous') mode.value = e.donnees.mode ?? 'liste';
    texte.value = donneesVersTexte(e.type, e.donnees);
    rafraichir();
  } }, h('option', { value: '' }, '— un exercice existant —'), existants.map(e => h('option', { value: e.id }, `${TYPES[e.type].nom} · ${e.titre}`)));

  const boutonsType = Object.entries(TYPES).filter(([cle]) => AIDE[cle]).map(([cle, t]) => h('button', { type: 'button', class: 'choix-type', 'data-type': cle, onclick: () => choisirType(cle, true) },
    h('span', { class: 'icone-type', 'aria-hidden': 'true' }, t.icone), t.nom));

  function choisirType(cle, avecExemple) {
    type = cle;
    boutonsType.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.type === cle)));
    regle.textContent = AIDE[cle].regle;
    texte.placeholder = AIDE[cle].exemple;
    champMode.hidden = cle !== 'trous';
    champJustifier.hidden = cle !== 'vraifaux';
    // L'exemple remplace le texte seulement s'il est vide ou s'il s'agit encore d'un autre exemple (jamais le travail d'Anthony).
    const estUnExemple = Object.values(AIDE).some(a => a.exemple === texte.value);
    if (avecExemple && (!texte.value.trim() || estUnExemple)) texte.value = AIDE[cle].exemple;
    rafraichir();
  }

  function exerciceCourant() {
    const { donnees, erreurs: errs } = texteVersDonnees(type, texte.value, { mode: mode.value, justifier: justifier.checked });
    const ex = { id: identifiant(titre.value), type, titre: titre.value.trim() || 'Sans titre', consigne: consigne.value.trim(), ...(capacite.value.trim() ? { capacite: capacite.value.trim() } : {}), donnees };
    return { ex, errs };
  }

  let minuteur;
  function rafraichir() {
    clearTimeout(minuteur);
    minuteur = setTimeout(() => {
      const { ex, errs } = exerciceCourant();
      vider(erreurs, errs.map(e => h('li', {}, e)));
      vider(apercu, errs.length || !texte.value.trim()
        ? h('p', { class: 'doux' }, 'L\'aperçu apparaîtra ici dès que l\'exercice sera complet.')
        : [h('h3', {}, ex.titre), lecteur(ex)]);
    }, 350);
  }
  [titre, consigne, capacite, texte].forEach(x => x.addEventListener('input', rafraichir));
  mode.addEventListener('change', rafraichir);
  justifier.addEventListener('change', rafraichir);

  const enregistrer = () => {
    const { ex, errs } = exerciceCourant();
    if (errs.length) { sortie.textContent = 'Corrigez d\'abord les points en rouge.'; return; }
    const lien = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(ex, null, 2)], { type: 'application/json' })), download: `${ex.id}.json` });
    lien.click(); setTimeout(() => URL.revokeObjectURL(lien.href), 2000);
    sortie.textContent = `Fichier « ${ex.id}.json » enregistré dans vos Téléchargements.`;
  };
  const copier = async () => {
    const { ex, errs } = exerciceCourant();
    if (errs.length) { sortie.textContent = 'Corrigez d\'abord les points en rouge.'; return; }
    try { await navigator.clipboard.writeText(JSON.stringify(ex, null, 2)); sortie.textContent = 'Exercice copié.'; }
    catch { sortie.textContent = 'La copie n\'a pas marché sur ce navigateur : utilisez « Enregistrer le fichier ».'; }
  };

  vider(main,
    h('a', { class: 'retour', href: '#/prof' }, '← Espace professeur'),
    h('h1', {}, 'Créer un exercice'),
    h('p', { class: 'doux' }, 'Choisissez un modèle, écrivez l\'exercice en texte simple : l\'aperçu se joue à droite. Tout reste sur votre ordinateur.'),
    h('div', { class: 'createur' },
      h('div', { class: 'carte formulaire' },
        h('div', { class: 'types' }, boutonsType),
        champ('c-depart', 'Ou partir de', depart),
        champ('c-titre', 'Titre', titre),
        champ('c-consigne', 'Consigne', consigne),
        champ('c-capacite', 'Capacité du référentiel (facultatif)', capacite),
        champMode, champJustifier,
        champ('c-texte', 'L\'exercice', texte),
        regle, erreurs,
        h('div', { class: 'actions-createur' },
          h('button', { class: 'bouton principal', type: 'button', onclick: enregistrer }, 'Enregistrer le fichier'),
          h('button', { class: 'bouton secondaire', type: 'button', onclick: copier }, 'Copier')),
        sortie),
      h('div', { class: 'carte colonne-apercu' }, h('p', { class: 'etiquette-apercu' }, 'Aperçu élève'), apercu)));
  choisirType('paires', true);

  // Arrivée depuis « Vérifier un cours et ses exercices » : « Modifier » (on reprend l'exercice) ou « J'écris mes questions »
  // (exercice nouveau, sans données : on part de l'exemple du type). On le valide ici pour sa partie, à sa place
  // (fin de partie, ou au milieu : « apres » = le bloc du cours juste avant, voir cours/milieu-partie.js).
  let brouillon = null;
  try { brouillon = JSON.parse(sessionStorage.getItem('site.brouillon')); sessionStorage.removeItem('site.brouillon'); } catch { /* rien */ }
  if (brouillon?.exercice && TYPES[brouillon.exercice.type]) {
    const e = brouillon.exercice;
    if (e.donnees) {
      choisirType(e.type, false);
      titre.value = e.titre ?? ''; consigne.value = e.consigne ?? ''; capacite.value = e.capacite ?? '';
      if (e.type === 'trous') mode.value = e.donnees.mode ?? 'liste';
      if (e.type === 'vraifaux') justifier.checked = !!e.donnees.justifier;
      texte.value = donneesVersTexte(e.type, e.donnees);
    } else {
      choisirType(e.type, true);
      capacite.value = e.capacite ?? '';
      setTimeout(() => titre.focus(), 0);
    }
    rafraichir();
    const place = e.apres != null ? { apres: e.apres, apresTexte: e.apresTexte } : {};
    main.querySelector('.retour').href = `#/proposer/${brouillon.coursId}/${e.partie}`;
    main.querySelector('.retour').textContent = '← Vérifier le cours';
    main.querySelector('.actions-createur').prepend(h('button', { class: 'bouton principal', type: 'button', onclick: () => {
      const { ex, errs } = exerciceCourant();
      if (errs.length) { sortie.textContent = 'Corrigez d\'abord les points en rouge.'; return; }
      D.validerExercice(brouillon.coursId, { ...ex, id: e.id ?? `${brouillon.coursId}-prof-${Date.now().toString(36)}`, partie: e.partie, ...place, ...(e.ordre != null ? { ordre: e.ordre } : {}) });
      location.hash = `#/proposer/${brouillon.coursId}/${e.partie}`;
    } }, `✓ Valider pour la partie ${e.partie + 1}${e.apres != null ? ' (au milieu)' : ''}`));
  }
}
