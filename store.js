// Everything is kept in this browser with IndexedDB. Nothing is sent anywhere.
(() => {
  const D = {quotes: {}, marks: {}, prefs: {}}, subs = {quotes: [], marks: [], prefs: []};
  let idb;
  const opened = new Promise((ok, no) => {
    const r = indexedDB.open('quote-sky', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('docs');
    r.onerror = () => no(r.error);
    r.onsuccess = () => {
      idb = r.result;
      const c = idb.transaction('docs').objectStore('docs').openCursor();
      c.onerror = () => no(c.error);
      c.onsuccess = () => {
        const x = c.result;
        if (!x) return ok();
        const [col, id] = [x.key.slice(0, x.key.indexOf('/')), x.key.slice(x.key.indexOf('/') + 1)];
        if (D[col]) D[col][id] = x.value;
        x.continue();
      };
    };
  });
  const snap = c => ({metadata: {fromCache: false}, docs: Object.entries(D[c]).map(([id, v]) => ({id, exists: true, data: () => ({...v})}))});
  const tell = c => subs[c].forEach(f => f(snap(c)));
  const commit = list => new Promise((ok, no) => {
    const t = idb.transaction('docs', 'readwrite'), s = t.objectStore('docs');
    for (const [k, v] of list) v === null ? s.delete(k) : s.put(v, k);
    t.oncomplete = ok;
    t.onerror = t.onabort = () => no(t.error);
  });
  const db = {
    collection: c => ({onSnapshot: (f, bad) => opened.then(() => { subs[c].push(f); f(snap(c)); }, bad)}),
    doc: p => {
      const i = p.indexOf('/'), c = p.slice(0, i), id = p.slice(i + 1);
      return {
        set: async v => { await commit([[p, v]]); D[c][id] = v; tell(c); },
        delete: async () => { await commit([[p, null]]); delete D[c][id]; tell(c); }
      };
    }
  };
  const canSend = f => { try { return !!navigator.canShare?.({files: [f]}); } catch { return false; } };
  // hand a file to the share sheet, or download it where there is none
  const send = async (blob, name, type) => {
    let f = new File([blob], name, {type});
    if (!canSend(f) && type === 'application/json') { const g = new File([blob], name.replace(/json$/, 'txt'), {type: 'text/plain'}); if (canSend(g)) f = g; }
    if (canSend(f)) return navigator.share({files: [f]});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(f); a.download = f.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  };
  window.claude = {use: async n => n === 'db' ? (await opened, db) : n === 'downloads' ? {save: ({filename, data}) => send(data, filename, 'image/png')} : null};
  window.quoteStore = {
    count: () => Object.keys(D.quotes).length,
    lastBackup: () => D.prefs.backup?.at || 0,
    changedSince: t => Object.values(D.quotes).some(q => (q.edited || q.at || 0) > t),
    async backup() {
      const n = new Date(), day = [n.getFullYear(), n.getMonth() + 1, n.getDate()].map(x => String(x).padStart(2, '0')).join('-');
      const {backup, ...prefs} = D.prefs;
      await send(new Blob([JSON.stringify({app: 'quote-sky', v: 1, quotes: D.quotes, marks: D.marks, prefs}, null, 1)]), `quote-sky-${day}.json`, 'application/json');
      await db.doc('prefs/backup').set({at: Date.now()});
    },
    async restore(file) {
      const j = JSON.parse(await file.text());
      if (j?.app !== 'quote-sky' || typeof j.quotes !== 'object') throw new Error('wrong file');
      const list = [];
      for (const [id, q] of Object.entries(j.quotes)) if (q && typeof q.t === 'string' && /^[\w-]{1,60}$/.test(id)) list.push(['quotes/' + id, q]);
      const good = list.length;
      if (!good) throw new Error('empty');
      for (const c of ['marks', 'prefs']) for (const [id, v] of Object.entries(j[c] || {})) if (v && typeof v === 'object' && /^[\w-]{1,60}$/.test(id)) list.push([c + '/' + id, v]);
      await commit(list);
      for (const [k, v] of list) { const i = k.indexOf('/'); D[k.slice(0, i)][k.slice(i + 1)] = v; }
      ['prefs', 'marks', 'quotes'].forEach(tell);
      navigator.storage?.persist?.();
      return good;
    }
  };
})();
