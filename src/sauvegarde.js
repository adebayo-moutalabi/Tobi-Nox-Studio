// Sauvegarde complète du Studio : ce que ce navigateur garde (favoris, suivi des publications, épisodes modifiés,
// réglages, choix de voix et répliques déjà générées) tient dans un seul fichier, à restaurer sur une autre adresse ou un autre appareil.
// Les clés API et les gestes privés n'y vont jamais : on les redonne à la main.

const PREFIX = 'tobinox.', AUDIO_DB = 'tobi-nox-voix', AUDIO = 'audio';
const secret = (k) => k.endsWith('.key');

const toB64 = (buf) => { const b = new Uint8Array(buf); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
const fromB64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0)).buffer;
const parse = (t, d) => { try { return JSON.parse(t) ?? d; } catch { return d; } };

const openDb = () => new Promise((done, fail) => {
  const r = indexedDB.open(AUDIO_DB, 1);
  r.onupgradeneeded = () => r.result.createObjectStore(AUDIO);
  r.onsuccess = () => done(r.result);
  r.onerror = () => fail(r.error);
});
const readAll = (db) => new Promise((done) => {
  const out = [], c = db.transaction(AUDIO).objectStore(AUDIO).openCursor();
  c.onsuccess = () => { const x = c.result; if (!x) return done(out); out.push([x.key, x.value]); x.continue(); };
  c.onerror = () => done(out);
});

export async function exportAll() {
  const ls = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(PREFIX) && !secret(k)) ls[k] = localStorage.getItem(k); }
  const rows = await readAll(await openDb());
  const audio = rows.filter(([, v]) => v instanceof ArrayBuffer || ArrayBuffer.isView(v)).map(([k, v]) => [k, toB64(v.buffer || v)]);
  return { studio: 'tobi-nox', version: 1, date: new Date().toISOString(), ls, audio };
}

// Ajoute sans effacer : favoris réunis, suivi et épisodes fusionnés (ce qui est déjà ici gagne), le reste seulement s'il manque.
export async function importAll(data) {
  if (data?.studio !== 'tobi-nox' || typeof data.ls !== 'object') throw new Error("ce fichier n'est pas une sauvegarde du Studio.");
  for (const [k, v] of Object.entries(data.ls)) {
    if (!k.startsWith(PREFIX) || secret(k)) continue;
    const cur = localStorage.getItem(k);
    if (cur === null) localStorage.setItem(k, v);
    else if (k === 'tobinox.favoris') localStorage.setItem(k, JSON.stringify([...new Set([...parse(v, []), ...parse(cur, [])])]));
    else if (k === 'tobinox.publications' || k === 'tobinox.scripts') localStorage.setItem(k, JSON.stringify({ ...parse(v, {}), ...parse(cur, {}) }));
  }
  const db = await openDb();
  const have = new Set((await readAll(db)).map(([k]) => JSON.stringify(k)));
  let added = 0;
  await new Promise((done, fail) => {
    const tx = db.transaction(AUDIO, 'readwrite'), s = tx.objectStore(AUDIO);
    for (const [k, v] of data.audio || []) if (!have.has(JSON.stringify(k))) { s.put(fromB64(v), k); added++; }
    tx.oncomplete = done; tx.onerror = () => fail(tx.error);
  });
  return { reglages: Object.keys(data.ls).length, voix: added };
}

export function mountSauvegarde({ el, save, say }) {
  el('saveAll').addEventListener('click', async () => {
    say('Préparation de la sauvegarde…');
    try {
      const data = await exportAll();
      save(new Blob([JSON.stringify(data)], { type: 'application/json' }), `studio-tobi-nox-${data.date.slice(0, 10)}.json`);
      say(`Sauvegarde prête : ${Object.keys(data.ls).length} réglages et ${data.audio.length} répliques de voix. Les clés API n'y sont pas.`);
    } catch (err) { say(`Sauvegarde impossible : ${err.message}`); }
  });
  el('restoreAll').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    say('Restauration…');
    try {
      const r = await importAll(JSON.parse(await f.text()));
      say(`Restauré : ${r.reglages} réglages et ${r.voix} répliques ajoutées. Rechargement…`);
      setTimeout(() => location.reload(), 1200);
    } catch (err) { say(`Restauration impossible : ${err.message.startsWith('ce fichier') ? err.message : "ce fichier ne peut pas être lu."}`); }
  });
}
