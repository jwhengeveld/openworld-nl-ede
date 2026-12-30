// Ede: de nagebouwde gebouwen, de draaiende wieken en wat Edenaren zoal zeggen.
import './stadtekst.js';
import { haak } from '../../engine/kern/haken.js';
import { bouwGebouwen, draaiWieken } from './gebouwen.js';
import './praatjes.js';
import './fun.js';
haak('bouwLaat', bouwGebouwen);
haak('omgeving', draaiWieken);
