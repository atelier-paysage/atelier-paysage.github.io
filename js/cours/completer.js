// Version Standard : les mots à trouver (en rouge dans les cours d'Anthony) deviennent des cases à remplir.
// L'élève tape le mot, puis « Vérifier mes mots » (ou Entrée) : juste en vert ; sinon en rouge, avec la
// correction à côté. Accents, majuscules, espaces et article de début ne comptent pas.
import { h } from '../dom.js';

const normal = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[’']/g, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()
  .replace(/^(le|la|les|l|un|une|des|du|de|d) /, '');

export const motJuste = (donne, attendu) => normal(donne) !== '' && normal(donne) === normal(attendu);

// Transforme les .rep d'une zone en cases ; renvoie le nombre de cases.
export function champsACompleter(zone) {
  const cases = [];
  for (const rep of [...zone.querySelectorAll('.rep')]) {
    const attendu = rep.textContent.trim();
    // Une réponse longue (une phrase entière en rouge) ne se tape pas mot pour mot : on la découvre en la touchant.
    if (attendu.length > 40) {
      rep.classList.add('rep-cache', 'rep-longue'); rep.setAttribute('role', 'button'); rep.setAttribute('tabindex', '0');
      rep.setAttribute('aria-label', 'Réponse à découvrir : touche pour la voir');
      const montrer = () => { rep.classList.remove('rep-cache'); rep.classList.add('rep-vu'); rep.removeAttribute('role'); };
      rep.addEventListener('click', montrer, { once: true });
      rep.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); montrer(); } }, { once: true });
      continue;
    }
    const champ = h('input', { type: 'text', class: 'case-mot', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Mot à compléter',
      style: `width:${Math.max(5, attendu.length + 2)}ch` });
    const correction = h('span', { class: 'correction-mot', hidden: true });
    const verifier = () => {
      if (!champ.value.trim()) { champ.classList.remove('juste', 'faux'); correction.hidden = true; return null; }
      const ok = motJuste(champ.value, attendu);
      champ.classList.toggle('juste', ok); champ.classList.toggle('faux', !ok);
      correction.hidden = ok; correction.textContent = ok ? '' : `→ ${attendu}`;
      return ok;
    };
    champ.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); verifier(); } });
    champ.addEventListener('input', () => { champ.classList.remove('juste', 'faux'); correction.hidden = true; });
    const groupe = h('span', { class: 'mot-a-completer' }, champ, correction);
    rep.replaceWith(groupe);
    cases.push({ verifier, champ });
  }
  if (!cases.length) return 0;
  const bilan = h('span', { class: 'bilan-mots', role: 'status', 'aria-live': 'polite' });
  zone.append(h('div', { class: 'verifier-mots' },
    h('button', { type: 'button', class: 'bouton secondaire', onclick: () => {
      const res = cases.map(c => c.verifier()).filter(r => r !== null);
      const justes = res.filter(Boolean).length;
      bilan.textContent = res.length < cases.length
        ? `${justes} juste${justes > 1 ? 's' : ''} sur ${res.length} remplie${res.length > 1 ? 's' : ''} · il reste ${cases.length - res.length} case${cases.length - res.length > 1 ? 's' : ''} vide${cases.length - res.length > 1 ? 's' : ''}`
        : justes === cases.length ? `Tout est juste : ${justes} sur ${cases.length} !` : `${justes} juste${justes > 1 ? 's' : ''} sur ${cases.length} · regarde les corrections en rouge.`;
    } }, '✔ Vérifier mes mots'), bilan));
  return cases.length;
}
