// De teksten van Ede, met een lader per taal zodat ze ook in een pakket werken; zie docs/TAAL.md
import { maakTaal } from '../../../engine/kern/taal/taal.js';
import nl from './nl.js';
export const t = maakTaal('ede', nl, { en: () => import('./en.js') });
