// Thinks about the next move beside the page (chessrules.js), so the map never stutters. Fetched when you sit down to a game.
import { makeGame_, think, LEVELS } from './chessrules.js';
onmessage = ({ data: { n, list, level } }) => { const G = makeGame_(list), S = []; { const B = makeGame_([]).B; for (const m of list) { S.push(B.h1, B.h2); B.make(m); } } postMessage({ ...think(G.B, LEVELS[level], Math.random, S), n }); /* its number last: think() has an n of its own, how many positions it looked at */ };
