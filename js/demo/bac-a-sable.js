// MODE DÉMO (idée 218, demande d'Anthony du 15/12/2026) — LE BAC À SABLE, chargé AVANT le site (script classique).
// Le vrai site tourne tel quel, mais :
//  1. sa mémoire (localStorage) est remplacée par une mémoire à part, propre à l'onglet (sessionStorage, préfixe
//     « demo: ») : la démonstration ne touche jamais au travail d'un vrai élève sur cet ordinateur, et s'efface en
//     fermant l'onglet ;
//  2. rien ne peut partir sur Internet : la page n'autorise que son propre site (CSP connect-src 'self' dans demo.html),
//     et ici, l'envoi en ligne (Firebase, Atelier) est déclaré éteint ;
//  3. la classe est la classe FICTIVE de la maquette (classe.json), jamais la vraie (classe-reelle.json) ;
//  4. seuls quelques cours sont montrés (COURS_DEMO ci-dessous), pas la totalité.
(function () {
  'use strict';
  // Les cours visibles dans la démonstration (un par bâtiment). Pour en changer : modifier cette liste.
  var COURS_DEMO = ['a387-la-taille-des-arbres-et-des-arbustes', 'a571-les-materiels-manuels-et-leur-maintenanc', 'a588-arbre-1-les-arbres-du-lycee'];
  // L'élève fictive de la démonstration (un code de la classe fictive) et les pseudos fictifs de ses camarades.
  var ELEVE = 'KP7M2H';
  var PSEUDOS = { KP7M2H: 'Mésange curieuse', TR4WZ9: 'Hérisson rusé', BX3NQ6: 'Tulipe joyeuse', HD8FJ2: 'Chêne solide' };

  // ---- 1. La mémoire à part ----
  var PREFIXE = 'demo:';
  var vraie = window.sessionStorage;
  var memoire = {
    getItem: function (k) { return vraie.getItem(PREFIXE + k); },
    setItem: function (k, v) { vraie.setItem(PREFIXE + k, String(v)); },
    removeItem: function (k) { vraie.removeItem(PREFIXE + k); },
    clear: function () { for (var i = vraie.length - 1; i >= 0; i--) { var k = vraie.key(i); if (k && k.indexOf(PREFIXE) === 0) vraie.removeItem(k); } },
    key: function (n) { var l = []; for (var i = 0; i < vraie.length; i++) { var k = vraie.key(i); if (k && k.indexOf(PREFIXE) === 0) l.push(k.slice(PREFIXE.length)); } return l[n] === undefined ? null : l[n]; },
    get length() { var n = 0; for (var i = 0; i < vraie.length; i++) if ((vraie.key(i) || '').indexOf(PREFIXE) === 0) n++; return n; },
  };
  // Une seule chose est lue dans la vraie mémoire, sans rien y écrire : les textes de la démonstration que le
  // professeur vient de modifier sur cet ordinateur (pas encore revenus de l'Atelier), pour qu'il les voie tout de suite.
  try { window.DEMO_TEXTES_LOCAUX = JSON.parse(window.localStorage.getItem('site.demoTextes') || 'null'); } catch (e) { window.DEMO_TEXTES_LOCAUX = null; }
  Object.defineProperty(window, 'localStorage', { configurable: true, get: function () { return memoire; } });

  // ---- 2 à 4. Ce que le site lit : envoi en ligne éteint, classe fictive, quelques cours ----
  var vraiFetch = window.fetch.bind(window);
  var json = function (o) { return Promise.resolve(new Response(JSON.stringify(o), { status: 200, headers: { 'Content-Type': 'application/json' } })); };
  window.fetch = function (entree, options) {
    var url = new URL(typeof entree === 'string' ? entree : entree.url, location.href);
    if (url.origin !== location.origin) return Promise.reject(new TypeError('Démonstration : rien ne part sur Internet.'));
    if (/\/contenu\/classe-reelle\.json$/.test(url.pathname)) return Promise.resolve(new Response('', { status: 404 }));
    if (/\/contenu\/en-ligne\.json$/.test(url.pathname)) return json({ actif: false });
    if (/\/contenu\/index\.json$/.test(url.pathname)) {
      return vraiFetch(entree, options).then(function (r) { return r.json(); }).then(function (s) {
        s.cours = COURS_DEMO.slice(); return json(s);
      });
    }
    return vraiFetch(entree, options);
  };

  // ---- L'élève fictive est « connectée » dès l'ouverture (dans la mémoire à part) ----
  if (!memoire.getItem('site.code')) {
    memoire.setItem('site.code', JSON.stringify(ELEVE));
    memoire.setItem('site.pseudos', JSON.stringify(PSEUDOS));
  }
  window.DEMO = { ELEVE: ELEVE, COURS: COURS_DEMO, PSEUDOS: PSEUDOS, memoire: memoire,
    recommencer: function () { memoire.clear(); vraie.removeItem('demo-guide'); location.href = 'demo.html'; } };
})();
