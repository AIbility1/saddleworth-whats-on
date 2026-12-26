// What the cover says while the street is got ready: what is being done, and how much of it is done. Nothing here is guessed: the
// first part goes by the bytes that have come, the last by how many of the drawing programs are ready.
export function makeCover(words, bar) {
  let need = 0, come = 0, heard = performance.now(), files = null, step = 'fetch', now = 0; const early = [];
  const show = (t, f) => { now = Math.max(now, Math.min(1, f)); if (words && step !== 'done') words.textContent = t; if (bar) bar.style.transform = `scaleX(${now.toFixed(3)})`; }, mb = (v) => (v / 1e6).toFixed(1);
  const say = () => { if (step !== 'fetch') return; if (!need) return show('Loading the street…', 0); const slow = performance.now() - heard > 6000; show(`${slow ? 'Waiting for the connection' : 'Loading the street'}: ${mb(Math.min(come, need))} of ${mb(need)} MB`, .6 * Math.min(1, come / need)); };
  const timer = setInterval(() => (step === 'fetch' ? say() : clearInterval(timer)), 1000);
  return {
    // n bytes more have come; the first call may say how many are wanted
    tell(n, first) { if (first) { need = first.all; files = first.files; for (const f of early.splice(0)) this.file(f); } if (n) heard = performance.now(); come += n; say(); },
    file(f) { if (!files) return early.push(f); this.tell(files[f] || 0); },
    // a new step, shown before the work starts
    async now(t, f) { step = 'work'; show(t, f); await new Promise((ok) => { const k = setTimeout(ok, 120); requestAnimationFrame(() => setTimeout(() => { clearTimeout(k); ok(); }, 0)); }); },
    part: (t, f) => show(t, f),
    get over() { return step === 'done'; },
    done() { step = 'done'; clearInterval(timer); if (bar) bar.parentNode.hidden = true; },
  };
}
