/**
 * The extra clock faces, keyed by their `variant` name. Each face supplies:
 *
 *   theme              its default theme
 *   styles             CSS, added to the clock's
 *   template(el, z)    markup for the screen
 *   update(el, z, first)
 *   tickRate(el)       optional; otherwise the clock's own (smooth or ticking seconds)
 */
import { scatter } from './scatter.js';
import { dots } from './dots.js';
import { circles } from './circles.js';
import { square } from './square.js';
import { perimeter } from './perimeter.js';
import { grammar } from './grammar.js';
import { tiles } from './tiles.js';
import { orbit } from './orbit.js';
import { stretch } from './stretch.js';

export const FACES = { scatter, dots, circles, square, perimeter, grammar, tiles, orbit, stretch };
