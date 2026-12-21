// « Ma formation » (idée 235) : les CARTES DE CHERCHEUR (cadrage § 4 bis), les FICHES DE SYNTHÈSE et les RENDUS avec
// leur RÉTRO-PLANNING (lecture + cases à cocher). Les sources sont écrites « document, page », sans lien vers le PDF.
import { h, vider } from '../dom.js';
import * as L from '../formation/leitner.js';
import * as S from '../formation/synchro.js';
import * as C from '../formation/contenu.js';
import { estLocal } from '../formation/firebase.js';
import { adresse, page, sources, noteComplement, fiche, etatEnvoi, deblocage } from '../formation/ui.js';

export async function afficher(main, formation, ecran, id) {
  if (ecran === 'chercheurs') return id ? unChercheur(main, formation, id) : galerie(main, formation);
  if (ecran === 'fiches') return id ? uneFiche(main, formation, id) : fiches(main, formation);
  return planning(main, formation);
}

// La photo (Wikimedia Commons seulement) ou une silhouette avec les initiales.
function portrait(ch, grand = false) {
  const url = C.adressePhoto(ch, estLocal());
  const silhouette = () => h('span', { class: 'initiales', 'aria-hidden': 'true' }, C.initiales(ch));
  if (!url) return h('div', { class: ['portrait', grand && 'grand'] }, silhouette());
  const img = h('img', { src: url, alt: `Photo de ${C.nomComplet(ch)}`, loading: 'lazy', referrerpolicy: 'no-referrer', onerror: () => img.replaceWith(silhouette()) });
  return h('div', { class: ['portrait', grand && 'grand'] }, img);
}

// ——— La galerie des chercheurs : recherche, tri par nom ou par époque ———
function galerie(main, formation) {
  const { contenu, cle: f } = formation;
  const recherche = h('input', { type: 'search', placeholder: 'Chercher un nom, une discipline…', 'aria-label': 'Chercher un chercheur' });
  const d = deblocage(formation);
  const tri = h('select', { 'aria-label': 'Trier' }, d.actif ? h('option', { value: 'rang' }, 'Les plus cités') : null, h('option', { value: 'nom' }, 'Par nom'), h('option', { value: 'epoque' }, 'Par époque'));
  const grille = h('div', { class: 'galerie-chercheurs' });
  const dessiner = () => {
    let liste = C.chercherChercheurs(contenu.chercheurs, recherche.value, tri.value === 'rang' ? 'nom' : tri.value);
    if (tri.value === 'rang') liste = liste.sort((a, b) => d.rangs.get(a.id) - d.rangs.get(b.id));
    // Idée 235 (18/12) : un chercheur pas encore débloqué est grisé, « à venir », avec son rang (rien d'autre n'est montré).
    vider(grille, liste.length ? liste.map(ch => (d.debloques.has(ch.id)
      ? h('a', { class: ['carte-chercheur', d.acquis.has(ch.id) && 'acquis'], href: adresse(f, 'chercheurs', ch.id) },
        portrait(ch), h('strong', {}, C.nomComplet(ch)), h('span', { class: 'doux petit' }, C.dates(ch)), h('span', { class: 'petit' }, ch.discipline ?? ''),
        d.actif ? h('span', { class: 'etat-chercheur petit' }, d.acquis.has(ch.id) ? '✓ acquis' : 'en cours') : null)
      : h('div', { class: 'carte-chercheur verrouille', 'aria-label': `${C.nomComplet(ch)} : à venir, rang ${d.rangs.get(ch.id)}` },
        h('div', { class: 'portrait' }, h('span', { class: 'initiales', 'aria-hidden': 'true' }, '🔒')), h('strong', {}, C.nomComplet(ch)),
        h('span', { class: 'etat-chercheur petit' }, `à venir · rang ${d.rangs.get(ch.id)}`))))
      : h('p', { class: 'doux' }, 'Aucun chercheur ne correspond.'));
  };
  recherche.addEventListener('input', dessiner);
  tri.addEventListener('change', dessiner);
  vider(main, page({ retour: adresse(f), texteRetour: formation.entete.titre, icone: '👤', titre: 'Les chercheurs', detail: d.actif ? `${d.debloques.size} chercheurs débloqués sur ${contenu.chercheurs.length}. Un chercheur acquis (carte ouverte et ses cartes en boîte ${formation.entete.deblocage?.boite_acquise ?? 3}) en débloque un autre.` : `${contenu.chercheurs.length} cartes : touchez une carte pour l'ouvrir.` },
    h('div', { class: 'outils-galerie' }, recherche, tri), grille));
  dessiner();
}

function unChercheur(main, formation, id) {
  const { contenu, cle: f } = formation;
  const ch = contenu.parId.chercheurs.get(id);
  if (!ch || !deblocage(formation, { annonce: false }).debloques.has(id)) { location.hash = adresse(f, 'chercheurs'); return; }
  // Ouvrir sa carte = « consulté » (une des deux conditions pour l'acquérir) ; peut débloquer le suivant.
  if (!S.progression(formation).chercheurs[id]?.consulte_le) {
    S.noterChercheur(f, id, { consulte_le: L.jourDe(), debloque_le: null, maj: L.maintenantISO(), par: 'site' });
    S.synchroniser(formation);
  }
  const d = deblocage(formation);
  const prog = S.progression(formation).cartes;
  const cartes = contenu.cartes.filter(c => c.chercheur === id);
  const m = L.maitrise(cartes, prog);
  const credit = C.adressePhoto(ch, estLocal()) && ch.photo ? h('p', { class: 'credit-photo petit doux' }, `Photo : ${[ch.photo.auteur, ch.photo.licence].filter(Boolean).join(' · ')}${ch.photo.page_commons ? ' · Wikimedia Commons' : ''}`) : null;
  const notions = (ch.notions ?? []).map(n => contenu.parId.notions.get(n)).filter(Boolean);
  vider(main, page({ retour: adresse(f, 'chercheurs'), texteRetour: 'Les chercheurs', icone: '👤', titre: C.nomComplet(ch) },
    h('section', { class: 'carte fiche-chercheur' },
      h('div', { class: 'entete-chercheur' }, h('div', {}, portrait(ch, true), credit),
        h('div', {},
          C.dates(ch) ? h('p', { class: 'grand' }, C.dates(ch), ' ', ch.dates_complement ? noteComplement() : null) : null,
          ch.pays ? h('p', {}, h('strong', {}, 'Pays : '), ch.pays) : null,
          ch.discipline ? h('p', {}, h('strong', {}, 'Discipline : '), ch.discipline) : null)),
      ch.presentation ? h('p', {}, ch.presentation) : null),
    notions.length ? h('section', { class: 'carte' }, h('h2', {}, 'Notions abordées'),
      notions.map(n => h('details', { class: 'notion-repliee' }, h('summary', {}, n.intitule),
        h('p', {}, n.definition), n.exemple ? h('p', { class: 'doux' }, h('strong', {}, 'Exemple. '), n.exemple) : null,
        sources(n.sources, contenu, { complement: n.complement })))) : null,
    (ch.principes ?? []).length ? h('section', { class: 'carte' }, h('h2', {}, 'Principes théoriques'),
      h('ol', { class: 'principes' }, ch.principes.map(p => h('li', {}, p.texte, sources(p.sources, contenu, { complement: p.complement }))))) : null,
    (ch.cite_dans ?? []).length ? h('section', { class: 'carte' }, h('h2', {}, 'Cité dans'),
      h('ul', {}, C.textesSources(ch.cite_dans, contenu).map(t => h('li', {}, `📄 ${t}`)))) : null,
    h('section', { class: 'carte' }, h('h2', {}, 'Ma maîtrise'),
      d.actif ? h('p', {}, d.acquis.has(id) ? '✓ Acquis : il a débloqué un autre chercheur.' : `En cours : il sera acquis quand ses cartes seront en boîte ${formation.entete.deblocage?.boite_acquise ?? 3}.`) : null,
      m ? h('p', {}, h('span', { class: ['niveau-maitrise', `niveau-${m.niveau}`] }, m.texte), ` — ${cartes.length} carte${cartes.length > 1 ? 's' : ''} de révision sur ce chercheur.`)
        : h('p', { class: 'doux' }, 'Pas encore de carte de révision sur ce chercheur.'))));
}

// ——— Les fiches de synthèse ———
function fiches(main, formation) {
  const { contenu, cle: f } = formation;
  const parModule = contenu.modules.map(m => [m, contenu.fiches.filter(x => x.module === m.id)]).filter(([, l]) => l.length);
  const sansModule = contenu.fiches.filter(x => !contenu.parId.modules.has(x.module));
  const lien = x => h('a', { class: 'tuile-prof tuile-couleur couleur-encre', href: adresse(f, 'fiches', x.id) }, h('span', { class: 'icone', 'aria-hidden': 'true' }, '📄'), h('strong', {}, x.titre));
  vider(main, page({ retour: adresse(f), texteRetour: formation.entete.titre, icone: '📄', titre: 'Fiches de synthèse' },
    contenu.fiches.length ? null : h('p', { class: 'doux' }, 'Pas encore de fiche.'),
    parModule.map(([m, l]) => [h('h2', { class: 'titre-groupe' }, `${m.code ? `${m.code} · ` : ''}${m.titre}`), h('div', { class: 'tuiles-prof' }, l.map(lien))]),
    sansModule.length ? [h('h2', { class: 'titre-groupe' }, 'Autres'), h('div', { class: 'tuiles-prof' }, sansModule.map(lien))] : null));
}

function uneFiche(main, formation, id) {
  const { contenu, cle: f } = formation;
  const x = contenu.fiches.find(y => y.id === id);
  if (!x) { location.hash = adresse(f, 'fiches'); return; }
  vider(main, page({ retour: adresse(f, 'fiches'), texteRetour: 'Fiches de synthèse', icone: '📄', titre: x.titre, detail: contenu.parId.modules.get(x.module)?.titre },
    h('article', { class: 'carte' }, fiche(x.contenu_markdown), sources(x.sources, contenu))));
}

// ——— Les rendus et leur rétro-planning ———
function planning(main, formation) {
  const { contenu, cle: f } = formation;
  const jour = L.jourDe();
  const etat = etatEnvoi(formation);
  const zone = h('div', {});
  const MOTS = { faite: '✓ faite', 'en-retard': '⚠️ en retard', 'en-cours': 'en cours', 'a-venir': 'à venir' };
  const dessiner = () => {
    const prog = S.progression(formation).etapes;
    const rendus = [...contenu.rendus].sort((a, b) => (a.date_rendu < b.date_rendu ? -1 : 1));
    vider(zone, rendus.length ? rendus.map(r => {
      const reste = L.joursEntre(jour, r.date_rendu);
      return h('section', { class: ['carte', 'rendu', r.rendu_le && 'rendu-fait'] },
        h('h2', {}, r.titre),
        h('p', { class: 'date-rendu' }, `📅 À rendre le ${C.dateCourte(r.date_rendu)}`,
          r.rendu_le ? ` — rendu le ${C.dateCourte(r.rendu_le)} ✓` : reste >= 0 ? ` — dans ${reste} jour${reste > 1 ? 's' : ''}` : ` — dépassé de ${-reste} jour${reste < -1 ? 's' : ''}`),
        contenu.parId.modules.get(r.module) ? h('p', { class: 'doux petit' }, contenu.parId.modules.get(r.module).titre) : null,
        r.consignes ? h('p', {}, r.consignes) : null,
        h('ol', { class: 'etapes' }, [...(r.etapes ?? [])].sort((a, b) => a.ordre - b.ordre).map(e => {
          const quoi = L.etatEtape(e, prog[e.id], jour);
          const caseACocher = h('input', { type: 'checkbox', checked: !!prog[e.id]?.faite, 'aria-label': `Étape faite : ${e.titre}`,
            onchange: ev => {
              const faite = ev.target.checked;
              S.noterEtape(f, e.id, { faite, faite_le: faite ? jour : null, maj: L.maintenantISO(), par: 'site' });
              dessiner();
              etat.envoyer();
            } });
          return h('li', { class: ['etape', `etape-${quoi}`] },
            h('label', {}, caseACocher, h('span', { class: 'titre-etape' }, e.titre)),
            h('span', { class: 'petit doux' }, [e.debut_prevu && `du ${C.dateCourte(e.debut_prevu)}`, e.fin_prevue && `au ${C.dateCourte(e.fin_prevue)}`].filter(Boolean).join(' '), ' · ', h('span', { class: 'mot-etat' }, MOTS[quoi])));
        })));
    }) : h('p', { class: 'doux' }, 'Pas encore de rendu.'));
  };
  vider(main, page({ retour: adresse(f), texteRetour: formation.entete.titre, icone: '📅', titre: 'Rendus et planning', detail: 'Cochez une étape quand elle est faite : l\'Atelier le saura.' }, etat, zone));
  dessiner();
}
