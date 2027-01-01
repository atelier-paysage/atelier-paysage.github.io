// Les jardiniers du « Mot juste » sont devenus communs à tous les jeux : personnages.js (01/01/2027).
import { personnages } from './personnages.js';
export { NOMBRE_JARDINIERS, tirage } from './personnages.js';
export const jardiniers = (nombre, graine, avatars = null) => personnages(nombre, graine, avatars, 'mj-perso');
