// unpacks the village model beside the page (pack.js)
import { open } from './pack.js';
const plain = (b) => { const h = new Uint8Array(b, 0, 2); return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; };
onmessage = async ({ data: { n, b, q } }) => { try { const r = open(await plain(b), ...q); postMessage({ n, r }, [r.bin]); } catch (e) { postMessage({ n, e: String(e) }); } };
