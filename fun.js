// Geheimen en leesteksten die alleen in Ede kloppen. Wat er staat volgt uit stad.json; de rest van de geheimen zit in elke stad (spellen/grap).
import { G } from '../../engine/kern/core.js';
import { on } from '../../engine/kern/input.js';
import { STAD } from '../../engine/kern/stad.js';
import { pl } from '../../engine/speler/player.js';
import { EIGEN_GEHEIM, EIGEN_TEKST } from '../../spellen/grap/eigen.js';
import { t } from './taal/index.js';

const bij = (id, r) => {
  const p = STAD.plekken.find(q => q[0] === id);
  return !!p && Math.hypot(p[2] - pl.x, p[3] - pl.z) < r;
};
/** het midden van de twee doorgangen onder het raadhuis */
const RAADHUIS = [
  [173, 18],
  [189, 21],
];
let groet = -99;
on('KeyH', () => {
  if (pl.mode === 'walk') groet = G.time;
});

EIGEN_GEHEIM.push(
  {
    id: 'ede-raadhuis',
    get naam() {
      return t('geheim.ede-raadhuis.naam');
    },
    get tip() {
      return t('geheim.ede-raadhuis.tip');
    },
    get zin() {
      return t('geheim.ede-raadhuis.zin');
    },
    euro: 6,
    toets: () => pl.mode !== 'fly' && RAADHUIS.some(([x, z]) => Math.hypot(pl.x - x, pl.z - z) < 5),
  },
  {
    id: 'ede-dans',
    get naam() {
      return t('geheim.ede-dans.naam');
    },
    get tip() {
      return t('geheim.ede-dans.tip');
    },
    get zin() {
      return t('geheim.ede-dans.zin');
    },
    euro: 7,
    toets: () => bij('chico', 14) && G.time - groet < 1,
  },
  {
    id: 'ede-molens',
    get naam() {
      return t('geheim.ede-molens.naam');
    },
    get tip() {
      return t('geheim.ede-molens.tip');
    },
    get zin() {
      return t('geheim.ede-molens.zin');
    },
    euro: 12,
    toets: (c, m) => {
      for (const p of ['concordia', 'keetmolen']) if (bij(p, 28)) m[p] = G.time;
      return ['concordia', 'keetmolen'].every(p => m[p] && G.time - m[p] < 300);
    },
  },
  {
    id: 'ede-podium',
    get naam() {
      return t('geheim.ede-podium.naam');
    },
    get tip() {
      return t('geheim.ede-podium.tip');
    },
    get zin() {
      return t('geheim.ede-podium.zin');
    },
    euro: 8,
    toets: c => pl.mode === 'walk' && bij('kuil', 40) && c.stil > 15,
  },
  {
    id: 'ede-ster',
    get naam() {
      return t('geheim.ede-ster.naam');
    },
    get tip() {
      return t('geheim.ede-ster.tip');
    },
    get zin() {
      return t('geheim.ede-ster.zin');
    },
    euro: 9,
    toets: c => pl.mode === 'walk' && (c.uur > 22 || c.uur < 5) && bij('stingerbol', 30) && c.stil > 4,
  }
);

EIGEN_TEKST.push(
  ['oudekerk', 'plaquette', () => t('lees.oudekerk')],
  ['concordia', 'verboden', () => t.lijst('lees.concordia')],
  ['keetmolen', 'plaquette', () => t('lees.keetmolen')],
  ['raadhuis', 'plaquette', () => t('lees.raadhuis')],
  ['station', 'briefje', () => t('lees.station')],
  ['nizo', 'verboden', () => t.lijst('lees.nizo')],
  ['kernhem', 'plaquette', () => t('lees.kernhem')],
  ['stingerbol', 'briefje', () => t('lees.stingerbol')],
  ['proosdij', 'verboden', () => t.lijst('lees.proosdij')],
  ['ontherocks', 'briefje', () => t('lees.ontherocks')]
);
