// La première plantation de la journée est complète ; ensuite l'élève choisit (idée 318, décidé par Anthony le 31/12/2026).
// Rien n'est rangé à part : on relit le journal de l'élève. Une plantation annulée n'y est pas, donc elle ne compte pas.
import { estCompteTest } from '../../donnees.js';
import { surCetOrdinateur } from '../../en-attente.js';

// Le jour vu par l'élève (le journal est en heure universelle : autour de minuit, la date serait fausse).
export const jourLocal = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');

export const completeFaite = (actions, maintenant = new Date()) => actions.some(a =>
  a.type === 'plantation' && a.facon === 'complete' && a.par !== 'professeur' && jourLocal(new Date(a.date)) === jourLocal(maintenant));

// Ouverte à tous les élèves le 31/12/2026, à la demande d'Anthony. Pour la refermer (ordinateur d'Anthony et comptes de
// test seulement) : mettre false.
const OUVERTE_AUX_ELEVES = true;
export const plantationActive = code => OUVERTE_AUX_ELEVES || estCompteTest(code) || surCetOrdinateur();
