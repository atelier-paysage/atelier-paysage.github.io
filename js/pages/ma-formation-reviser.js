// « Ma formation » (idée 235) : la RÉVISION DU JOUR (boîtes de Leitner + degré de certitude) et les EXERCICES
// (moteur d'exercices du site, js/exercices/), avec remédiation après une erreur (la notion et ses pages).
// Chaque réponse est gardée d'abord sur l'appareil, puis envoyée (toutes les 5 réponses et à la fin) : rien ne se perd.
import { h, vider } from '../dom.js';
import * as L from '../formation/leitner.js';
import * as S from '../formation/synchro.js';
import { versExerciceSite, toutJuste } from '../formation/contenu.js';
import { adresse, page, remediation, sources, etatEnvoi, deblocage } from '../formation/ui.js';
import { accessible } from '../formation/deblocage.js';
import { lancerExercice } from '../exercices/moteur.js';
import { melanger } from '../exercices/outils.js';

const NIVEAUX = { reconnaitre: 'Reconnaître', definir: 'Définir', preciser: 'Préciser', mettre_en_lien: 'Mettre en lien' };
const QUESTIONS_PAR_SERIE = 10;

export async function afficher(main, formation, ecran, id) {
  if (ecran === 'revision') return revision(main, formation);
  if (!id) return choixExercices(main, formation);
  return serie(main, formation, id);
}

// Une séance (révision ou exercices) : toutes ses réponses, envoyées ensemble (seances/{id}).
function nouvelleSeance(formation, sorte) {
  const d = new Date();
  const id = `s-${L.jourDe(d).replace(/-/g, '')}-${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}-${Math.random().toString(36).slice(2, 6)}`;
  const seance = { id, sorte, appareil: 'telephone', debut: L.maintenantISO(d), fin: null, reponses: [], maj: L.maintenantISO(d) };
  return {
    seance,
    noter(reponse) {
      seance.reponses.push({ id: `${id}-${seance.reponses.length + 1}`, le: L.maintenantISO(), ...reponse });
      seance.maj = L.maintenantISO();
      S.noterSeance(formation.cle, seance);
      if (seance.reponses.length % 5 === 0) S.synchroniser(formation);
    },
    finir() { seance.fin = seance.maj = L.maintenantISO(); S.noterSeance(formation.cle, seance); return S.synchroniser(formation); },
  };
}

// Les 4 boutons de certitude (choisis AVANT la correction).
function choixCertitude(quand) {
  let choisi = null;
  const boutons = L.CERTITUDES.map(c => h('button', { type: 'button', class: 'bouton secondaire certitude', 'aria-pressed': 'false',
    onclick: () => { choisi = c.valeur; boutons.forEach(b => b.setAttribute('aria-pressed', String(b === boutons[L.CERTITUDES.indexOf(c)]))); quand(c.valeur); } },
  h('span', { 'aria-hidden': 'true' }, c.icone), ' ', c.texte));
  const zone = h('div', { class: 'certitudes', role: 'group', 'aria-label': 'Mon degré de certitude' }, boutons);
  zone.valeur = () => choisi;
  return zone;
}

const libelleCarte = (carte, contenu) => [contenu.parId.modules.get(carte.module)?.titre, contenu.parId.chercheurs.get(carte.chercheur) ? `👤 ${contenu.parId.chercheurs.get(carte.chercheur).nom}` : null].filter(Boolean).join(' · ');

// ——— La révision du jour ———
function revision(main, formation) {
  const { contenu, cle: f } = formation;
  const etats = () => S.progression(formation).cartes;
  const ouverts = deblocage(formation).debloques;         // pas les cartes d'un chercheur encore verrouillé
  const cartes = L.cartesDuJour(contenu.cartes.filter(c => accessible(c, ouverts)), etats());
  const retour = { retour: adresse(f), texteRetour: formation.entete.titre, icone: '🧠', titre: 'Révision du jour' };
  if (!cartes.length) {
    const prochaine = Object.values(etats()).map(e => e.echeance).filter(Boolean).sort()[0];
    vider(main, page(retour, h('section', { class: 'carte fin-revision' }, h('p', { class: 'grand' }, '🎉 Rien à revoir aujourd\'hui.'),
      prochaine ? h('p', { class: 'doux' }, `Prochaines cartes le ${prochaine.split('-').reverse().join('/')}.`) : null), etatEnvoi(formation)));
    return;
  }
  const s = nouvelleSeance(formation, 'revision');
  const bilan = { justes: 0, erreursSures: [] };
  let i = 0;
  const zone = h('div', { class: 'zone-revision' });
  vider(main, page({ ...retour, detail: `${cartes.length} carte${cartes.length > 1 ? 's' : ''} : choisissez votre certitude, puis regardez la réponse.` }, zone));

  const montrer = () => {
    if (i >= cartes.length) return fin();
    const carte = cartes[i], avant = etats()[carte.id];
    const reponse = h('div', { class: 'verso', hidden: true });
    const suite = h('div', { class: 'suite-carte' });
    const certitude = choixCertitude(() => { certitude.querySelectorAll('button').forEach(b => { b.disabled = true; }); reponse.hidden = false; vider(suite, h('p', { class: 'doux' }, 'Votre réponse était-elle juste ?'), h('div', { class: 'boutons-juste' },
      h('button', { type: 'button', class: 'bouton principal', onclick: () => noter(true) }, '✓ Je savais'),
      h('button', { type: 'button', class: 'bouton secondaire', onclick: () => noter(false) }, '✗ Je ne savais pas'))); });
    vider(reponse, h('p', { class: 'texte-verso' }, carte.verso));
    vider(zone,
      h('div', { class: 'avancee' }, h('span', {}, `Carte ${i + 1} / ${cartes.length}`), h('progress', { max: cartes.length, value: i })),
      h('article', { class: 'carte carte-revision' },
        h('p', { class: 'doux petit' }, libelleCarte(carte, contenu), avant ? ` · boîte ${avant.boite}` : ' · nouvelle'),
        h('p', { class: 'texte-recto' }, carte.recto), reponse),
      h('p', { class: 'consigne-certitude' }, 'Avant de voir la réponse : êtes-vous sûr de la connaître ?'), certitude, suite);

    function noter(juste) {
      const c = certitude.valeur(), apres = L.repondre(avant, juste, c);
      S.noterCarte(f, carte.id, apres);
      const erreurSure = !juste && L.estSur(c);
      s.noter({ carte: carte.id, question: null, juste, certitude: c, reponse: null, erreur_sure: erreurSure });
      if (juste) bilan.justes++;
      if (erreurSure) bilan.erreursSures.push(carte);
      if (juste) deblocage(formation);                     // un chercheur acquis en débloque un autre tout de suite
      const notion = contenu.parId.notions.get(carte.notion);
      vider(suite,
        h('p', { class: ['retour-carte', juste ? 'juste' : 'faux'] }, juste
          ? (apres.boite > (avant?.boite ?? 0) ? `✓ Boîte ${apres.boite} : elle revient dans ${L.INTERVALLES[apres.boite]} jour${L.INTERVALLES[apres.boite] > 1 ? 's' : ''}.` : `✓ Juste, mais pas sûr : elle reste en boîte ${apres.boite}.`)
          : `✗ Retour en boîte 1 : elle revient demain.${erreurSure ? ' Erreur « sûre de soi » : à reprendre en priorité.' : ''}`),
        juste ? null : remediation(notion, contenu),
        h('button', { type: 'button', class: 'bouton principal large', onclick: () => { i++; montrer(); } }, i + 1 < cartes.length ? 'Carte suivante →' : 'Terminer'));
    }
  };

  async function fin() {
    const envoi = s.finir();
    const boites = L.compterBoites(contenu.cartes, etats());
    const etat = etatEnvoi(formation);
    vider(zone, h('section', { class: 'carte fin-revision' },
      h('p', { class: 'grand' }, `Séance terminée : ${bilan.justes} / ${cartes.length} justes.`),
      bilan.erreursSures.length ? h('div', {}, h('p', {}, h('strong', {}, '⚠️ Erreurs « sûres de soi » — à relire :')),
        h('ul', {}, bilan.erreursSures.map(c => h('li', {}, `${c.recto} → ${c.verso}`)))) : null,
      h('div', { class: 'boites-leitner' }, boites.map((n, k) => h('div', { class: ['boite-leitner', `boite-${k}`] }, h('strong', {}, n), h('span', { class: 'petit' }, k ? `boîte ${k}` : 'jamais vues')))),
      etat,
      h('a', { class: 'bouton principal', href: adresse(f) }, 'Retour à ma formation')));
    await envoi;
    etat.replaceWith(etatEnvoi(formation));
  }
  montrer();
}

// ——— Les exercices ———
function choixExercices(main, formation) {
  const { cle: f } = formation;
  const contenu = { ...formation.contenu, questions: questionsOuvertes(formation) };
  const tuile = (id, titre, n) => h('a', { class: 'tuile-prof tuile-couleur couleur-encre', href: adresse(f, 'exercices', id) },
    h('span', { class: 'icone', 'aria-hidden': 'true' }, '✍️'), h('strong', {}, titre), h('span', { class: 'pastille-outil' }, `${n} question${n > 1 ? 's' : ''}`));
  vider(main, page({ retour: adresse(f), texteRetour: formation.entete.titre, icone: '✍️', titre: 'Exercices',
    detail: `Une série de ${QUESTIONS_PAR_SERIE} questions au plus, mélangées. Avant de valider : votre degré de certitude.` },
  h('div', { class: 'tuiles-prof' },
    tuile('tout', '🔀 Tous les modules, mélangés', contenu.questions.length),
    contenu.modules.map(m => [m, contenu.questions.filter(q => q.module === m.id).length]).filter(([, n]) => n)
      .map(([m, n]) => tuile(m.id, `${m.code ? `${m.code} · ` : ''}${m.titre}`, n)))));
}

// Les questions proposées : aucune d'un chercheur encore verrouillé.
const questionsOuvertes = formation => { const d = deblocage(formation, { annonce: false }); return formation.contenu.questions.filter(q => accessible(q, d.debloques)); };

function serie(main, formation, id) {
  const { contenu, cle: f } = formation;
  const questions = melanger(questionsOuvertes(formation).filter(q => id === 'tout' || q.module === id)).slice(0, QUESTIONS_PAR_SERIE);
  const module = contenu.parId.modules.get(id);
  const zone = h('div', { class: 'zone-revision' });
  vider(main, page({ retour: adresse(f, 'exercices'), texteRetour: 'Exercices', icone: '✍️', titre: module ? module.titre : 'Tous les modules' }, zone));
  if (!questions.length) { vider(zone, h('p', {}, 'Pas encore de questions ici.')); return; }
  const s = nouvelleSeance(formation, 'exercices');
  let i = 0, justes = 0;

  const montrer = () => {
    if (i >= questions.length) return fin();
    const q = questions[i];
    const ex = versExerciceSite(q);
    const corps = h('div', { class: 'corps-exercice' });
    const suite = h('div', { class: 'suite-carte' });
    const valider = h('button', { type: 'button', class: 'bouton principal large', disabled: true }, q.type === 'ouverte' ? 'Voir la réponse modèle' : 'Valider');
    const certitude = choixCertitude(() => { valider.disabled = false; });
    const consigne = ['qcm', 'vrai_faux'].includes(q.type) ? null : h('p', { class: 'consigne-exercice' }, q.enonce);
    vider(zone,
      h('div', { class: 'avancee' }, h('span', {}, `Question ${i + 1} / ${questions.length}`), h('progress', { max: questions.length, value: i })),
      h('article', { class: 'carte carte-exercice' }, h('p', { class: 'doux petit' }, NIVEAUX[q.niveau] ?? '', q.notion && contenu.parId.notions.get(q.notion) ? ` · ${contenu.parId.notions.get(q.notion).intitule}` : ''),
        consigne, corps),
      h('p', { class: 'consigne-certitude' }, 'Votre degré de certitude :'), certitude, valider, suite);

    let moteur = null, champ = null;
    if (ex) moteur = lancerExercice(corps, ex);
    else { champ = h('textarea', { rows: 5, class: 'ex-ouverte', 'aria-label': 'Ma réponse' }); vider(corps, champ); }

    const conclure = (juste, reponse) => {
      const c = certitude.valeur();
      if (juste) justes++;
      s.noter({ carte: null, question: q.id, juste, certitude: c, reponse, erreur_sure: !juste && L.estSur(c) });
      vider(suite,
        h('p', { class: ['retour-carte', juste ? 'juste' : 'faux'] }, juste ? '✓ Juste.' : `✗ Pas tout à fait.${L.estSur(c) ? ' Vous étiez sûr : à reprendre en priorité.' : ''}`),
        q.explication ? h('p', {}, q.explication) : null,
        sources(q.sources, contenu),
        juste ? null : remediation(contenu.parId.notions.get(q.notion), contenu),
        h('button', { type: 'button', class: 'bouton principal large', onclick: () => { i++; montrer(); } }, i + 1 < questions.length ? 'Question suivante →' : 'Terminer'));
    };

    valider.onclick = () => {
      valider.disabled = true;
      certitude.querySelectorAll('button').forEach(b => { b.disabled = true; });
      valider.hidden = true;
      if (moteur) { const r = moteur.verifier(true); conclure(toutJuste(r), null); return; }
      // Question ouverte : la réponse modèle et les idées attendues, puis on s'évalue soi-même (technique de Feynman).
      champ.disabled = true;
      const d = q.donnees ?? {};
      vider(suite,
        h('section', { class: 'carte reponse-modele' },
          (d.elements_attendus ?? []).length ? [h('p', {}, h('strong', {}, 'Les idées attendues')), h('ul', {}, d.elements_attendus.map(e => h('li', {}, e)))] : null,
          d.reponse_modele ? [h('p', {}, h('strong', {}, 'Une réponse possible')), h('p', {}, d.reponse_modele)] : null),
        h('p', { class: 'doux' }, 'Comparez avec votre réponse :'),
        h('div', { class: 'boutons-juste' },
          h('button', { type: 'button', class: 'bouton principal', onclick: () => conclure(true, champ.value.slice(0, 2000)) }, '✓ J\'avais l\'essentiel'),
          h('button', { type: 'button', class: 'bouton secondaire', onclick: () => conclure(false, champ.value.slice(0, 2000)) }, '✗ Il me manquait des idées')));
    };
  };

  async function fin() {
    const envoi = s.finir();
    const etat = etatEnvoi(formation);
    vider(zone, h('section', { class: 'carte fin-revision' }, h('p', { class: 'grand' }, `Série terminée : ${justes} / ${questions.length} justes.`), etat,
      h('div', { class: 'boutons-juste' }, h('a', { class: 'bouton principal', href: adresse(f, 'exercices', id), onclick: () => setTimeout(() => dispatchEvent(new HashChangeEvent('hashchange')), 0) }, '🔁 Une autre série'),
        h('a', { class: 'bouton secondaire', href: adresse(f) }, 'Retour à ma formation'))));
    await envoi;
    etat.replaceWith(etatEnvoi(formation));
  }
  montrer();
}
