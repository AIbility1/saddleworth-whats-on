// Reads a piece of country away from the main thread (see sheets.js).
import { readSheets, buffers } from './sheets.js';
self.onmessage = async ({ data: { id, q } }) => { try { const ok = await readSheets(q); self.postMessage({ id, ok }, buffers(ok)); } catch (e) { self.postMessage({ id, no: String(e && e.message || e) }); } };
