/* =========================================================
   Fabulous · restos & glaciers — East High edition
   Carte Leaflet + OpenStreetMap, recherche Photon,
   enregistrement local + dépôt GitHub (API contents).
   ========================================================= */
(() => {
'use strict';

// ---------- Réglages ----------
const DATA_PATH = 'lieux.json';
// Fonds de carte sans clé : OpenStreetMap, puis OpenStreetMap France en secours
const OSM_ATTR = '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">les contributeurs OpenStreetMap</a>';
const TILE_SOURCES = [
  { url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', opts: { maxZoom: 19, attribution: OSM_ATTR } },
  { url: 'https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png', opts: { subdomains: 'abc', maxZoom: 19, attribution: OSM_ATTR + ' · OSM France' } },
];
const PHOTON = 'https://photon.komoot.io';               // lieux par leur nom (OpenStreetMap)
const GEOPF = 'https://data.geopf.fr/geocodage';          // adresses (Base Adresse Nationale, IGN)
const NOMINATIM = 'https://nominatim.openstreetmap.org';  // secours, 1 requête/s max
const DEFAULT_VIEW = { center: [46.6, 2.4], zoom: 6 };
const COMPACT_BELOW_ZOOM = 13;
const DEFAULT_NOTE = 75;

const TYPES = {
  resto:   { label: 'Resto',   plural: 'restos' },
  glacier: { label: 'Glacier', plural: 'glaciers' },
};
const TIERS = [
  { min: 95, label: 'Breaking Free',            hint: 'Le sommet absolu' },
  { min: 85, label: 'Fabulous',                 hint: 'Validé par Sharpay' },
  { min: 75, label: 'Bop to the Top',           hint: 'Très, très bon' },
  { min: 65, label: "Get'cha Head in the Game", hint: 'Solide, on y retourne' },
  { min: 50, label: 'Stick to the Status Quo',  hint: 'Correct, sans plus' },
  { min: 0,  label: 'Gotta Go My Own Way',      hint: 'On ne reviendra pas' },
];

// ---------- Pictos dessinés ----------
const SVG = (d, extra = '') => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${d}</svg>`;
const ICON = {
  resto: SVG('<path d="M7 3v8M4.5 3v4.5a2.5 2.5 0 0 0 5 0V3M7 11v10"/><path d="M17.5 3c-2 1.8-2.6 6-1.2 9.2h1.9V21"/>'),
  glacier: SVG('<path d="M6.3 10.6C5.4 6.6 8.3 3.5 12 3.5s6.6 3.1 5.7 7.1"/><path d="M5.6 10.6h12.8"/><path d="M7 11l5 10 5-10"/><path d="M9.2 13.5l4.6 3.6M14.8 13.5l-4.6 3.6"/>'),
  star: SVG('<path d="M12 3.2l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6-4.5-4.1 6-.7z"/>'),
  trophy: SVG('<path d="M8 4h8v5.5a4 4 0 0 1-8 0z"/><path d="M8 6H5.2a3 3 0 0 0 3 4.2M16 6h2.8a3 3 0 0 1-3 4.2"/><path d="M12 13.5V17M8.5 20.5h7M10 17h4v3.5h-4z"/>'),
  cloud: SVG('<path d="M7.2 18.5h10a4.2 4.2 0 0 0 .4-8.4 5.8 5.8 0 0 0-11.1 1.6 3.4 3.4 0 0 0 .7 6.8z"/>'),
  plus: SVG('<path d="M12 5v14M5 12h14"/>', ' stroke-width="3"'),
  locate: SVG('<circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/>'),
  camera: SVG('<path d="M4 8.5h3.2L9 6h6l1.8 2.5H20v10.5H4z"/><circle cx="12" cy="13.5" r="3.3"/>'),
  pin: SVG('<path d="M12 21.5s-6.5-5.6-6.5-11.3a6.5 6.5 0 0 1 13 0c0 5.7-6.5 11.3-6.5 11.3z"/><circle cx="12" cy="10.2" r="2.4"/>'),
  map: SVG('<path d="M3.5 6.5l5.5-2 6 2 5.5-2v13l-5.5 2-6-2-5.5 2z"/><path d="M9 4.5v13M15 6.5v13"/>'),
  swap: SVG('<path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5"/>'),
  trash: SVG('<path d="M4.5 6.5h15M9.5 6.5V4h5v2.5M6.5 6.5l1 14h9l1-14M10 10.5v6.5M14 10.5v6.5"/>'),
  x: SVG('<path d="M6 6l12 12M18 6L6 18"/>', ' stroke-width="2.8"'),
  search: SVG('<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/>'),
  check: SVG('<path d="M4.5 12.5l5 5 10-11"/>', ' stroke-width="2.8"'),
  house: SVG('<path d="M4 11l8-6.5 8 6.5M6.5 9.5V20h11V9.5M10 20v-5.5h4V20"/>'),
  city: SVG('<path d="M3.5 20.5h17M5 20.5V9l5-3v14.5M10 20.5V4h6v16.5M16 20.5V11h3.5v9.5"/><path d="M12.5 7.5h1M12.5 10.5h1M12.5 13.5h1"/>'),
  phone: SVG('<rect x="6.5" y="2.5" width="11" height="19" rx="2.2"/><path d="M10.5 18.5h3"/>'),
  share: SVG('<path d="M12 3.5v11M8 7.5l4-4 4 4"/><path d="M8.5 10.5H6v10h12v-10h-2.5"/>'),
  more: SVG('<circle cx="12" cy="5.5" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="18.5" r="1.3" fill="currentColor"/>'),
  dots: SVG('<circle cx="5.5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="18.5" cy="12" r="1.3" fill="currentColor"/>'),
  addHome: SVG('<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M12 8.5v7M8.5 12h7"/>'),
  calendar: SVG('<rect x="4" y="5.5" width="16" height="15" rx="1.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>'),
};
const ico = name => ICON[name] || '';

// ---------- Petits outils ----------
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => 'l-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const num = v => (v === '' || v == null || isNaN(+v)) ? null : +v;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const hasCoords = p => p && p.lat != null && p.lng != null;
const isMobile = () => matchMedia('(max-width: 820px)').matches;
const tierOf = n => n == null ? null : TIERS.find(t => n >= t.min);
const round6 = n => Math.round(n * 1e6) / 1e6;
const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;
const fmtDate = d => {
  if (!d) return '';
  const [y, m, dd] = String(d).split('-').map(Number);
  if (!y || !m) return String(d);
  return new Date(y, m - 1, dd || 1).toLocaleDateString('fr-FR', dd ? { day: 'numeric', month: 'long', year: 'numeric' } : { month: 'long', year: 'numeric' });
};
const shortAddr = a => String(a || '').split(',').slice(-1)[0].trim();
const gmapsUrl = p => {
  const q = p.adresse ? `${p.nom}, ${p.adresse}` : hasCoords(p) ? `${p.lat},${p.lng}` : `${p.nom} ${p.ville || ''}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q.trim())}`;
};

let toastTimer;
function toast(msg, ms = 2600) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('is-on'), ms);
}

function ask(text, yesLabel = 'Oui') {
  return new Promise(resolve => {
    const m = $('#confirm');
    $('#confirmText').textContent = text;
    $('#confirmYes').textContent = yesLabel;
    m.hidden = false;
    const done = v => { m.hidden = true; $('#confirmYes').onclick = $('#confirmNo').onclick = null; resolve(v); };
    $('#confirmYes').onclick = () => done(true);
    $('#confirmNo').onclick = () => done(false);
    $('#confirmNo').focus();
  });
}

// ---------- État ----------
const state = {
  places: [],
  filter: 'tout',
  rankTab: 'resto',
  sheet: null,          // { kind: 'add' | 'place' | 'toplace', id }
  selectedId: null,
  relocating: null,
  draft: null,
  lastAction: '',
  sync: 'idle',
};
let map, layer, draftMarker = null, meMarker = null;
const markers = new Map();

// ---------- Stockage local ----------
const LS = {
  data: 'fab.lieux.v1', pending: 'fab.pending.v1', deleted: 'fab.deleted.v1', lastSync: 'fab.lastSync.v1',
  gh: 'fab.github.v1', queue: 'fab.photoQueue.v1', photoDel: 'fab.photoDel.v1',
};
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn('localStorage', e); } };
const lsAdd = (k, v) => lsSet(k, [...new Set([...lsGet(k, []), v])]);
const lsRemove = (k, v) => lsSet(k, lsGet(k, []).filter(x => x !== v));

const idb = (() => {
  let dbp;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open('fabulous', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('photos');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
  const run = async (mode, fn) => {
    const db = await open();
    return new Promise((res, rej) => {
      const t = db.transaction('photos', mode);
      const req = fn(t.objectStore('photos'));
      t.oncomplete = () => res(req && req.result);
      t.onerror = () => rej(t.error);
    });
  };
  return {
    get: k => run('readonly', s => s.get(k)),
    put: (k, v) => run('readwrite', s => s.put(v, k)),
    del: k => run('readwrite', s => s.delete(k)),
  };
})();
const memBlobs = new Map();   // secours si IndexedDB indisponible
const urlCache = new Map();

// ---------- GitHub ----------
const b64encode = str => {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin);
};
const b64decode = b64 => new TextDecoder().decode(Uint8Array.from(atob(String(b64).replace(/\s/g, '')), c => c.charCodeAt(0)));
const blobToB64 = blob => new Promise((res, rej) => {
  const fr = new FileReader();
  fr.onload = () => res(String(fr.result).split(',')[1]);
  fr.onerror = () => rej(fr.error);
  fr.readAsDataURL(blob);
});

const gh = {
  cfg() { return lsGet(LS.gh, null); },
  ready() { const c = this.cfg(); return !!(c && c.token && c.owner && c.repo); },
  guess() {
    const h = location.hostname;
    if (h.endsWith('.github.io')) {
      const owner = h.split('.')[0];
      const seg = location.pathname.split('/').filter(Boolean)[0];
      return { owner, repo: seg && !seg.includes('.') ? seg : `${owner}.github.io`, branch: 'main' };
    }
    return { owner: '', repo: '', branch: 'main' };
  },
  path(p) { return '/contents/' + p.split('/').map(encodeURIComponent).join('/'); },
  async api(path, opts = {}) {
    const c = this.cfg();
    return fetch(`https://api.github.com/repos/${c.owner}/${c.repo}${path}`, {
      ...opts,
      cache: 'no-store',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${c.token}`,
        'X-GitHub-Api-Version': '2022-11-28',
        ...(opts.body ? { 'Content-Type': 'application/json' } : {}),
      },
    });
  },
  fail(r, write = false) {
    const msg = r.status === 401 ? 'jeton refusé'
      : (r.status === 403 || (write && r.status === 404)) ? 'le jeton n’a pas le droit d’écrire dans ce dépôt'
      : `GitHub ${r.status}`;
    const e = new Error(msg); e.status = r.status; e.noWrite = r.status === 403 || (write && r.status === 404); return e;
  },
  async getFile(p) {
    const c = this.cfg();
    const r = await this.api(`${this.path(p)}?ref=${encodeURIComponent(c.branch || 'main')}`);
    if (r.status === 404) return null;
    if (!r.ok) throw this.fail(r);
    return r.json();
  },
  async putFile(p, b64, message, sha) {
    const c = this.cfg();
    const r = await this.api(this.path(p), { method: 'PUT', body: JSON.stringify({ message, content: b64, branch: c.branch || 'main', ...(sha ? { sha } : {}) }) });
    if (!r.ok) throw this.fail(r, true);
    return r.json();
  },
  async deleteFile(p, message) {
    const f = await this.getFile(p);
    if (!f) return;
    const c = this.cfg();
    const r = await this.api(this.path(p), { method: 'DELETE', body: JSON.stringify({ message, sha: f.sha, branch: c.branch || 'main' }) });
    if (!r.ok && r.status !== 404) throw this.fail(r);
  },
  rawUrl(p) {
    const c = this.cfg() || this.guess();
    return c.owner && c.repo ? `https://raw.githubusercontent.com/${c.owner}/${c.repo}/${c.branch || 'main'}/${p}` : null;
  },
};

// ---------- Données ----------
const stableId = p => {   // id fixe pour les lieux ajoutés à la main dans le JSON
  const str = [p.type, p.nom || p.name, p.ville || p.city, p.adresse || p.address].join('|').toLowerCase();
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
  return 'l-' + h.toString(36);
};
function normalize(p) {
  const t = String(p.type || '').toLowerCase();
  const note = num(p.note);
  return {
    id: p.id || stableId(p),
    type: /glac|ice|gelat/.test(t) ? 'glacier' : 'resto',
    nom: String(p.nom || p.name || 'Sans nom').trim(),
    adresse: String(p.adresse || p.address || '').trim(),
    ville: String(p.ville || p.city || '').trim(),
    lat: num(p.lat),
    lng: num(p.lng ?? p.lon),
    note: note == null ? null : clamp(Math.round(note), 0, 100),
    date: p.date || null,
    photos: Array.isArray(p.photos) ? p.photos.filter(Boolean) : [],
    aVerifier: !!p.aVerifier,
    maj: +p.maj || 0,
  };
}
function parseData(txt) {
  const j = JSON.parse(txt);
  const arr = Array.isArray(j) ? j : (j.lieux || []);
  return { lieux: arr.map(normalize) };
}
function serialize(list) {
  const clean = [...list]
    .sort((a, b) => a.type.localeCompare(b.type) || a.nom.localeCompare(b.nom, 'fr'))
    .map(p => ({
      id: p.id, type: p.type, nom: p.nom, adresse: p.adresse || '', ville: p.ville || '',
      lat: hasCoords(p) ? round6(p.lat) : null, lng: hasCoords(p) ? round6(p.lng) : null,
      note: p.note, date: p.date || null, photos: p.photos,
      ...(p.aVerifier ? { aVerifier: true } : {}),
      maj: p.maj || 0,
    }));
  return JSON.stringify({ version: 1, lieux: clean }, null, 2) + '\n';
}
function mergeLists(remote, local, deleted = [], lastSync = 0) {
  const del = new Set(deleted), byId = new Map();
  for (const r of remote) if (!del.has(r.id)) byId.set(r.id, r);
  for (const l of local) {
    if (del.has(l.id)) continue;
    const r = byId.get(l.id);
    if (r) { if ((l.maj || 0) > (r.maj || 0)) byId.set(l.id, l); }
    else if ((l.maj || 0) > lastSync) byId.set(l.id, l);   // ajouté ici, pas encore envoyé
  }
  return [...byId.values()];
}
async function loadRemote() {
  if (gh.ready()) {
    const f = await gh.getFile(DATA_PATH);
    return f ? { ...parseData(b64decode(f.content)), sha: f.sha, raw: b64decode(f.content) } : { lieux: [], sha: null, raw: '' };
  }
  const r = await fetch(`${DATA_PATH}?t=${Date.now()}`, { cache: 'no-store' });
  if (!r.ok) throw new Error(`data ${r.status}`);
  return parseData(await r.text());
}
const getPlace = id => state.places.find(p => p.id === id);
const touch = p => { p.maj = Date.now(); };

// ---------- Enregistrement ----------
const SYNC_TEXT = {
  idle: 'Pas encore relié à GitHub : tes ajouts restent sur cet appareil',
  local: 'Ajouts enregistrés sur cet appareil seulement',
  pending: 'Envoi vers GitHub en attente…',
  syncing: 'Envoi vers GitHub…',
  ok: 'Relié à GitHub, tout est enregistré ✓',
  error: 'Échec de l’envoi vers GitHub',
};
function setSync(s, detail = '') {
  if (s === state.sync && !detail) detail = state.syncDetail || '';
  state.sync = s;
  state.syncDetail = detail;
  const b = $('#btnSync');
  b.dataset.state = s;
  const txt = SYNC_TEXT[s] + (detail ? ` (${detail})` : '');
  b.title = txt;
  $('#syncStatus').textContent = txt;
}

let pushTimer, pushing = false, pushAgain = false;
function persist(action) {
  if (action) state.lastAction = action;
  lsSet(LS.data, state.places);
  lsSet(LS.pending, true);
  if (gh.ready()) {
    setSync('pending');
    clearTimeout(pushTimer);
    pushTimer = setTimeout(push, 1500);
  } else setSync('local');
}

async function push() {
  if (!gh.ready()) return false;
  if (pushing) { pushAgain = true; return false; }
  pushing = true;
  let ok = false;
  setSync('syncing');
  try {
    // 1. Photos en attente
    for (const path of lsGet(LS.queue, [])) {
      const blob = memBlobs.get(path) || await idb.get(path).catch(() => null);
      if (blob) {
        try { await gh.putFile(path, await blobToB64(blob), `📸 Photo souvenir`); }
        catch (e) { if (e.status !== 422) throw e; }      // 422 : déjà présente
      }
      lsRemove(LS.queue, path);
    }
    // 2. Photos retirées
    for (const path of lsGet(LS.photoDel, [])) {
      try { await gh.deleteFile(path, '🗑️ Photo retirée'); } catch (e) { if (e.status === 401) throw e; console.warn(e); }
      lsRemove(LS.photoDel, path);
    }
    // 3. La liste des lieux
    for (let attempt = 0; ; attempt++) {
      const f = await gh.getFile(DATA_PATH);
      const rawRemote = f ? b64decode(f.content) : '';
      const remote = f ? parseData(rawRemote).lieux : [];
      const merged = mergeLists(remote, state.places, lsGet(LS.deleted, []), lsGet(LS.lastSync, 0));
      const body = serialize(merged);
      try {
        if (body !== rawRemote) await gh.putFile(DATA_PATH, b64encode(body), state.lastAction || '✨ Mise à jour des adresses', f && f.sha);
        state.places = merged;
        lsSet(LS.data, merged);
        lsSet(LS.pending, false);
        lsSet(LS.deleted, []);
        lsSet(LS.lastSync, Date.now());
        state.lastAction = '';
        renderAll();
        setSync('ok');
        ok = true;
        break;
      } catch (e) {
        if ((e.status === 409 || e.status === 422) && attempt < 2) continue;
        throw e;
      }
    }
  } catch (e) {
    console.error(e);
    setSync('error', e.message);
    if (e.status === 401) toast('GitHub refuse le jeton : va dans les coulisses (le nuage)', 6000);
    else if (e.noWrite) toast('Le jeton n’a pas accès au dépôt. Sur GitHub, modifie-le : Repository access › lesptitesadresses, et Contents › Read and write.', 10000);
  } finally {
    pushing = false;
    if (pushAgain) { pushAgain = false; push(); }
  }
  return ok;
}

async function pull() {
  try {
    const { lieux } = await loadRemote();
    if (lsGet(LS.pending, false)) state.places = mergeLists(lieux, state.places, lsGet(LS.deleted, []), lsGet(LS.lastSync, 0));
    else { state.places = lieux; lsSet(LS.data, lieux); lsSet(LS.lastSync, Date.now()); }
    renderAll();
    return true;
  } catch (e) { console.warn(e); return false; }
}

// ---------- Photos ----------
async function loadBitmap(file) {
  if ('createImageBitmap' in window) {
    try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { /* on tente autrement */ }
  }
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); res(img); };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('image illisible')); };
    img.src = url;
  });
}
async function compress(file, max = 1600, quality = .82) {
  const src = await loadBitmap(file);
  const w0 = src.width || src.naturalWidth, h0 = src.height || src.naturalHeight;
  const k = Math.min(1, max / Math.max(w0, h0));
  const w = Math.round(w0 * k), h = Math.round(h0 * k);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(src, 0, 0, w, h);
  if (src.close) src.close();
  return new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(new Error('compression')), 'image/jpeg', quality));
}
const newPhotoPath = id => `photos/${id}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}.jpg`;

async function storePhoto(path, blob) {
  memBlobs.set(path, blob);
  try { await idb.put(path, blob); } catch (e) { console.warn('IndexedDB', e); }
  if (!urlCache.has(path)) urlCache.set(path, URL.createObjectURL(blob));
  lsAdd(LS.queue, path);
}
function forgetPhoto(path) {
  if (lsGet(LS.queue, []).includes(path)) lsRemove(LS.queue, path);
  else lsAdd(LS.photoDel, path);
  idb.del(path).catch(() => {});
  memBlobs.delete(path);
  const u = urlCache.get(path);
  if (u && u.startsWith('blob:')) URL.revokeObjectURL(u);
  urlCache.delete(path);
}
async function photoURL(path) {
  if (urlCache.has(path)) return urlCache.get(path);
  let url = path;
  try {
    const blob = memBlobs.get(path) || await idb.get(path);
    if (blob) url = URL.createObjectURL(blob);
  } catch { /* rien */ }
  urlCache.set(path, url);
  return url;
}
async function setImg(img, path) {
  img.onerror = () => {
    const raw = gh.rawUrl(path);
    if (raw && img.src !== raw) img.src = raw;
    else img.closest('.thumb')?.classList.add('thumb--missing');
  };
  img.src = await photoURL(path);
}
async function addPhotos(id, files) {
  const p = getPlace(id);
  if (!p) return 0;
  let n = 0;
  for (const f of files) {
    try {
      const blob = await compress(f);
      const path = newPhotoPath(id);
      await storePhoto(path, blob);
      p.photos.push(path);
      n++;
    } catch (e) { console.warn(e); toast('Cette photo n’a pas pu être lue'); }
  }
  if (n) {
    touch(p);
    persist(`📸 ${plural(n, 'photo', 'photos')} : ${p.nom}`);
    renderMarkers();
    toast(n > 1 ? `${n} souvenirs ajoutés ★` : 'Souvenir ajouté ★');
  }
  return n;
}

// ---------- Recherche d'adresse ----------
const RESTO_TAGS = ['restaurant', 'fast_food', 'cafe', 'bar', 'pub', 'food_court', 'biergarten', 'bistro', 'deli', 'pastry', 'bakery'];
function kindOf(v = '', name = '') {
  if (v === 'ice_cream') return 'glacier';
  if (RESTO_TAGS.includes(v)) return 'resto';
  if (/glac(e|ier)|gelat|ice ?cream|sorbet/i.test(name)) return 'glacier';
  return null;
}
function photonToItem(f) {
  const p = f.properties || {};
  const [lng, lat] = f.geometry.coordinates;
  const street = [p.housenumber, p.street].filter(Boolean).join(' ');
  const ville = p.city || p.town || p.village || p.district || p.county || '';
  const adresse = [street, [p.postcode, ville].filter(Boolean).join(' ')].filter(Boolean).join(', ')
    || [p.state, p.country].filter(Boolean).join(', ');
  const poi = !!p.name && ['amenity', 'shop', 'tourism', 'leisure', 'craft', 'building'].includes(p.osm_key);
  return {
    nom: p.name || street || ville || 'Point sur la carte',
    adresse: p.name && !poi && !street ? [p.postcode, ville, p.country].filter(Boolean).join(' ') : adresse,
    ville, lat, lng, poi,
    kind: poi ? kindOf(p.osm_value, p.name) : null,
    icon: poi ? 'pin' : 'house',
    hn: !!p.housenumber,
    src: 'osm',
  };
}
function banToItem(f) {
  const p = f.properties || {};
  const [lng, lat] = f.geometry.coordinates;
  const ville = p.city || '';
  const isAddr = p.type === 'housenumber' || p.type === 'street' || p.type === 'locality';
  return {
    nom: p.name || p.label,
    adresse: isAddr ? `${p.name}, ${[p.postcode, ville].filter(Boolean).join(' ')}` : [p.postcode, ville].filter(Boolean).join(' '),
    ville, lat, lng, poi: false, kind: null,
    icon: p.type === 'municipality' ? 'city' : 'house',
    hn: p.type === 'housenumber',
    score: p.score || 0,
    banType: p.type,
    src: 'ban',
  };
}
function nominatimToItem(r) {
  const a = r.address || {};
  const street = [a.house_number, a.road].filter(Boolean).join(' ');
  const ville = a.city || a.town || a.village || a.municipality || '';
  const poi = !!r.name && !['place', 'highway', 'boundary'].includes(r.category);
  return {
    nom: r.name || street || r.display_name.split(',')[0],
    adresse: [street, [a.postcode, ville].filter(Boolean).join(' ')].filter(Boolean).join(', ') || r.display_name,
    ville, lat: +r.lat, lng: +r.lon, poi,
    kind: poi ? kindOf(r.type, r.name) : null,
    icon: poi ? 'pin' : 'house', hn: !!a.house_number, src: 'osm',
  };
}

const abortError = () => { const e = new Error('aborted'); e.name = 'AbortError'; return e; };
/* Les services gratuits demandent de ne pas les bombarder : on espace les appels. */
function makeQueue(gapMs) {
  let next = 0;
  return async signal => {
    const now = Date.now();
    const wait = Math.max(0, next - now);
    next = Math.max(now, next) + gapMs;
    if (wait) await sleep(wait);
    if (signal && signal.aborted) throw abortError();
  };
}
const photonSlot = makeQueue(900);
const nominatimSlot = makeQueue(1200);
const geoCache = new Map();
async function getJSON(url, signal) {
  if (geoCache.has(url)) return geoCache.get(url);
  const r = await fetch(url, { signal });
  if (!r.ok) { const e = new Error(`HTTP ${r.status}`); e.status = r.status; throw e; }
  const j = await r.json();
  geoCache.set(url, j);
  return j;
}
async function photonSearch(q, near, signal, limit = 7) {
  const p = new URLSearchParams({ q, limit });
  if (near) { p.set('lat', near.lat.toFixed(4)); p.set('lon', near.lng.toFixed(4)); }
  const url = `${PHOTON}/api/?${p}`;
  if (!geoCache.has(url)) await photonSlot(signal);
  const j = await getJSON(url, signal);
  return (j.features || []).map(photonToItem);
}
async function banSearch(q, { near, signal, limit = 6, autocomplete = 1, type } = {}) {
  const p = new URLSearchParams({ q: q.slice(0, 190), limit, autocomplete });
  if (near) { p.set('lat', near.lat.toFixed(4)); p.set('lon', near.lng.toFixed(4)); }
  if (type) p.set('type', type);
  const j = await getJSON(`${GEOPF}/search?${p}`, signal);
  return (j.features || []).map(banToItem);
}
async function nominatimSearch(q, signal) {
  const url = `${NOMINATIM}/search?format=jsonv2&addressdetails=1&limit=5&countrycodes=fr&accept-language=fr&q=${encodeURIComponent(q)}`;
  if (!geoCache.has(url)) await nominatimSlot(signal);
  return (await getJSON(url, signal)).map(nominatimToItem);
}

/* Barre de recherche : les lieux (OpenStreetMap) et les adresses (BAN) en même temps. */
async function geocode(q, signal, bias = true) {
  const near = bias && map.getZoom() >= 9 ? map.getCenter() : null;
  const [poi, ban] = await Promise.allSettled([photonSearch(q, near, signal), banSearch(q, { near, signal })]);
  if (signal && signal.aborted) throw abortError();
  if (poi.status === 'rejected' && ban.status === 'rejected') throw ban.reason;
  const a = poi.status === 'fulfilled' ? poi.value : [];
  const b = ban.status === 'fulfilled' ? ban.value : [];
  const places = a.filter(i => i.poi).sort((x, y) => (!!y.kind) - (!!x.kind));
  const seen = new Set();
  return [...places, ...b, ...a.filter(i => !i.poi)].filter(it => {
    const k = `${norm(it.nom)}|${norm(it.adresse)}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  }).slice(0, 9);
}
async function reverse(lat, lng) {
  try {
    const j = await getJSON(`${GEOPF}/reverse?lat=${lat.toFixed(6)}&lon=${lng.toFixed(6)}&limit=1`);
    const f = j.features && j.features[0];
    if (f) return banToItem(f);
  } catch { /* on tente OpenStreetMap */ }
  try {
    await photonSlot();
    const j = await getJSON(`${PHOTON}/reverse?lat=${lat}&lon=${lng}&limit=1`);
    const f = j.features && j.features[0];
    return f ? photonToItem(f) : null;
  } catch { return null; }
}

/* Comparaison souple des noms (« Le Hyde » ≈ « Hyde », accents ignorés). */
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const STOP = new Set(['le', 'la', 'les', 'l', 'de', 'du', 'des', 'd', 'chez', 'restaurant', 'resto', 'glacier', 'glaces', 'glace', 'maison', 'bistrot', 'et', 'au', 'aux', 'the']);
const nameTokens = s => norm(s).split(' ').filter(w => w.length > 2 && !STOP.has(w));
function sameName(a, b) {
  const ta = nameTokens(a), tb = new Set(nameTokens(b));
  if (!ta.length) return norm(a) === norm(b);
  const hits = ta.filter(w => tb.has(w) || [...tb].some(x => x.startsWith(w) || w.startsWith(x))).length;
  return hits / ta.length >= 0.5;
}
const distM = (a, b) => map.distance([a.lat, a.lng], [b.lat, b.lng]);

function parseGmaps(s) {
  if (!/google\.[a-z.]+\/maps|maps\.google\.|goo\.gl\/maps|maps\.app\.goo\.gl/i.test(s)) return null;
  const m = s.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/)
    || s.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/)
    || s.match(/[?&](?:q|query|ll|destination)=(-?\d+(?:\.\d+)?)(?:,|%2C)\s*(-?\d+(?:\.\d+)?)/i);
  if (!m) return { error: 'short' };
  const nm = s.match(/\/place\/([^/@?]+)/);
  let nom = '';
  try { nom = nm ? decodeURIComponent(nm[1].replace(/\+/g, ' ')) : ''; } catch { nom = ''; }
  return { nom: nom || 'Point Google Maps', adresse: '', ville: '', lat: +m[1], lng: +m[2], poi: !!nom, kind: kindOf('', nom), fromGmaps: true, icon: 'map' };
}

function mountSearch(root, { initial = '', autofocus = false, onPick }) {
  root.innerHTML = `
    <div class="search">
      ${ico('search')}
      <input type="search" class="input search__input" placeholder="Nom du lieu, adresse ou lien Google Maps" autocomplete="off" enterkeyhint="search" aria-label="Rechercher un lieu">
      <span class="search__spin" hidden></span>
    </div>
    <ul class="results" hidden></ul>`;
  const input = $('.search__input', root), list = $('.results', root), spin = $('.search__spin', root);
  input.value = initial;
  let timer, ctrl, items = [];
  const show = () => {
    list.hidden = false;
    list.innerHTML = items.length
      ? items.map((it, i) => `<li><button type="button" data-i="${i}"><span class="results__ico${it.kind ? ` results__ico--${it.kind}` : ''}">${ico(it.kind || it.icon || 'pin')}</span><span><b>${esc(it.nom)}</b><small>${esc(it.adresse || 'Position exacte')}</small></span></button></li>`).join('')
      : `<li class="results__empty">Aucun résultat… essaie en ajoutant la ville.</li>`;
  };
  const run = async () => {
    const q = input.value.trim();
    const g = parseGmaps(q);
    if (g) {
      if (g.error) {
        items = [];
        list.hidden = false;
        list.innerHTML = `<li class="results__empty">Les liens courts Google Maps ne contiennent pas la position. Ouvre le lien dans ton navigateur, puis copie l’adresse complète de la page (celle avec « @ »). Ou tape simplement le nom du lieu.</li>`;
        return;
      }
      items = [g];
      return show();
    }
    if (q.length < 3) { list.hidden = true; return; }
    if (ctrl) ctrl.abort();
    ctrl = new AbortController();
    spin.hidden = false;
    try { items = await geocode(q, ctrl.signal); show(); }
    catch (e) {
      if (e.name !== 'AbortError') {
        list.hidden = false;
        list.innerHTML = `<li class="results__empty">La recherche ne répond pas pour l’instant. Réessaie dans quelques secondes, ou touche la carte pour placer le point.</li>`;
      }
    } finally { spin.hidden = true; }
  };
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 320); });
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); clearTimeout(timer); run(); }
    if (e.key === 'ArrowDown' && !list.hidden) { e.preventDefault(); $('button', list)?.focus(); }
  });
  list.addEventListener('click', e => {
    const b = e.target.closest('button[data-i]');
    if (!b) return;
    const it = items[+b.dataset.i];
    list.hidden = true;
    input.value = it.nom;
    onPick(it);
  });
  if (initial) run();
  if (autofocus && !isMobile()) setTimeout(() => input.focus(), 300);
  return { input, run };
}

// ---------- Carte ----------
function initMap() {
  map = L.map('map', { zoomControl: false, worldCopyJump: true, zoomSnap: 0.5, maxZoom: 19 }).setView(DEFAULT_VIEW.center, DEFAULT_VIEW.zoom);
  L.control.zoom({ position: 'bottomleft', zoomInTitle: 'Zoomer', zoomOutTitle: 'Dézoomer' }).addTo(map);
  setTiles(0);
  map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
  layer = L.layerGroup().addTo(map);
  const onZoom = () => $('#map').classList.toggle('is-compact', map.getZoom() < COMPACT_BELOW_ZOOM);
  map.on('zoomend', () => { onZoom(); scheduleDeclutter(); });
  map.on('resize', scheduleDeclutter);
  onZoom();
  map.on('click', onMapClick);
}

let tileLayer = null, tileIdx = 0, tileErrors = 0;
function setTiles(i) {
  if (tileLayer) map.removeLayer(tileLayer);
  tileIdx = i;
  tileErrors = 0;
  const src = TILE_SOURCES[i];
  tileLayer = L.tileLayer(src.url, src.opts).addTo(map);
  tileLayer.on('tileload', () => { tileErrors = Math.max(0, tileErrors - 1); });
  tileLayer.on('tileerror', () => {
    if (++tileErrors > 6 && tileIdx < TILE_SOURCES.length - 1) setTiles(tileIdx + 1);
  });
}

const tilt = id => { let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) | 0; return ((Math.abs(h) % 5) - 2) * 0.9; };
function pinHtml(p, { selected = false, draft = false, label } = {}) {
  const cls = ['pin-wrap', `pin-wrap--${p.type}`, p.aVerifier && 'pin-wrap--verif', selected && 'is-selected', draft && 'pin-wrap--draft'].filter(Boolean).join(' ');
  return `<div class="${cls}">
    <div class="pin" style="--r:${draft ? -2 : tilt(p.id)}deg">
      <span class="pin__ico">${ico(p.type)}</span>
      <span class="pin__name">${esc(label ?? p.nom)}</span>
      ${draft ? '' : `<span class="pin__score">${p.note ?? '–'}</span>`}
      ${p.photos && p.photos.length ? `<span class="pin__cam" title="Photos souvenirs">${ico('camera')}</span>` : ''}
    </div>
    <span class="pin-dot"></span>
  </div>`;
}
const pinIcon = (p, opts) => L.divIcon({ className: 'pin-anchor', iconSize: [0, 0], iconAnchor: [0, 0], html: pinHtml(p, opts) });

function renderMarkers() {
  layer.clearLayers();
  markers.clear();
  for (const p of state.places) {
    if (!hasCoords(p)) continue;
    if (state.filter !== 'tout' && p.type !== state.filter) continue;
    const sel = p.id === state.selectedId;
    const drag = state.relocating === p.id;
    const m = L.marker([p.lat, p.lng], {
      icon: pinIcon(p, { selected: sel }),
      riseOnHover: true,
      draggable: drag,
      zIndexOffset: sel ? 2000 : Math.round((p.note ?? 0) * 3),
      title: `${p.nom} · ${p.note ?? '?'}/100`,
      alt: p.nom,
    });
    m.on('click', () => openPlace(p.id));
    if (drag) m.on('dragend', () => { const ll = m.getLatLng(); setLocation(p.id, { lat: ll.lat, lng: ll.lng }, { fromDrag: true }); });
    m.addTo(layer);
    markers.set(p.id, m);
  }
  scheduleDeclutter();
}

/* Quand les étiquettes se chevauchent, on garde le nom des mieux notées
   et on réduit les autres à « emoji + note » (le nom revient en zoomant). */
let declutterFrame = 0;
function scheduleDeclutter() {
  cancelAnimationFrame(declutterFrame);
  declutterFrame = requestAnimationFrame(declutter);
}
function declutter() {
  const items = [];
  for (const [id, m] of markers) {
    const el = m.getElement() && m.getElement().querySelector('.pin-wrap');
    if (el) { el.classList.remove('is-mini'); items.push({ id, el, p: getPlace(id) }); }
  }
  if ($('#map').classList.contains('is-compact')) return;
  for (const it of items) { const r = it.el.querySelector('.pin').getBoundingClientRect(); it.box = [r.left - 3, r.top - 3, r.right + 3, r.bottom + 3]; }
  items.sort((a, b) => (b.id === state.selectedId) - (a.id === state.selectedId) || (b.p.note ?? -1) - (a.p.note ?? -1));
  const placed = [];
  const hit = bx => placed.some(o => bx[0] < o[2] && bx[2] > o[0] && bx[1] < o[3] && bx[3] > o[1]);
  const mini = [];
  for (const it of items) {
    if (!hit(it.box)) { placed.push(it.box); continue; }
    mini.push(it);
  }
  mini.forEach(it => it.el.classList.add('is-mini'));
}

function renderCounts() {
  const c = { tout: state.places.length, resto: 0, glacier: 0 };
  state.places.forEach(p => { c[p.type]++; });
  $$('[data-count]').forEach(b => { b.textContent = c[b.dataset.count]; });
  const n = state.places.filter(p => !hasCoords(p)).length;
  const btn = $('#btnToPlace');
  btn.hidden = !n;
  $('span', btn).textContent = `${n} à placer`;
  $('#empty').hidden = state.places.length > 0 || !!state.sheet;
}

function renderAll() {
  renderMarkers();
  renderCounts();
  if ($('#rank').classList.contains('is-open')) renderRank();
}

function fitAll() {
  const pts = state.places
    .filter(p => hasCoords(p) && (state.filter === 'tout' || p.type === state.filter))
    .map(p => [p.lat, p.lng]);
  if (!pts.length) return void map.setView(DEFAULT_VIEW.center, DEFAULT_VIEW.zoom);
  if (pts.length === 1) return void map.setView(pts[0], 15);
  map.fitBounds(pts, isMobile()
    ? { paddingTopLeft: [40, 150], paddingBottomRight: [40, 60], maxZoom: 15 }
    : { paddingTopLeft: [80, 130], paddingBottomRight: [80, 60], maxZoom: 15 });
}

/* Centre la carte sur un point en tenant compte des panneaux ouverts. */
function flyToVisible(latlng, zoom = map.getZoom()) {
  const size = map.getSize();
  let dx = 0, dy = 0;
  const sheet = $('#sheet'), rank = $('#rank');
  const sheetOpen = sheet.classList.contains('is-open'), rankOpen = rank.classList.contains('is-open');
  if (isMobile()) {
    const tb = $('.topbar');
    const top = document.body.classList.contains('sheet-open') ? 0 : tb.offsetTop + tb.offsetHeight;
    const openEl = sheetOpen ? sheet : rankOpen ? rank : null;
    const bottom = openEl ? size.y - openEl.offsetHeight : size.y;
    dy = size.y / 2 - (top + bottom) / 2;
  } else {
    const left = sheetOpen ? sheet.offsetLeft + sheet.offsetWidth : 0;
    const right = rankOpen ? rank.offsetLeft : size.x;
    dx = size.x / 2 - (left + right) / 2;
    dy = -30;
  }
  const pt = map.project(latlng, zoom).add([dx, dy]);
  map.flyTo(map.unproject(pt, zoom), zoom, { duration: .7 });
}

function setFilter(f) {
  state.filter = f;
  $$('[data-filter]').forEach(b => {
    const on = b.dataset.filter === f;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-pressed', on);
  });
  renderMarkers();
  const bounds = map.getBounds();
  const anyVisible = state.places.some(p => hasCoords(p) && (f === 'tout' || p.type === f) && bounds.contains([p.lat, p.lng]));
  if (!anyVisible) fitAll();
  if (f !== 'tout' && $('#rank').classList.contains('is-open')) { state.rankTab = f; renderRank(); }
  const sel = getPlace(state.selectedId);
  if (sel && f !== 'tout' && sel.type !== f) closeSheet();
}

function onMapClick(e) {
  const { lat, lng } = e.latlng;
  if (state.sheet && state.sheet.kind === 'add') return placeDraft(lat, lng, { fromClick: true });
  if (state.relocating) return setLocation(state.relocating, { lat, lng }, { fromClick: true });
  if (state.sheet) closeSheet();
}

// ---------- Panneaux ----------
function leaveSheet() {
  if (state.sheet && state.sheet.kind === 'add') clearDraft();
  if (state.relocating) { state.relocating = null; $('#map').classList.remove('is-picking'); }
  if (state.selectedId) { state.selectedId = null; renderMarkers(); }
  state.sheet = null;
}
function showSheet(kind, id) {
  if (isMobile()) closeRank();
  state.sheet = { kind, id };
  const sh = $('#sheet');
  sh.classList.add('is-open');
  sh.setAttribute('aria-hidden', 'false');
  document.body.classList.add('sheet-open');
  document.body.classList.toggle('sheet-add', kind === 'add');
  $('#sheetBody').scrollTop = 0;
  renderCounts();
}
function closeSheet() {
  leaveSheet();
  const sh = $('#sheet');
  sh.classList.remove('is-open');
  sh.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('sheet-open', 'sheet-add');
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  renderCounts();
}

// ---------- Note ----------
function tierHtml(n) {
  const t = tierOf(n);
  return t ? `${esc(t.label)}<small>${esc(t.hint)}</small>` : `Pas encore notée<small>glisse le curseur</small>`;
}
function scoreHtml(prefix, note) {
  const v = note ?? 50;
  return `
    <div class="score">
      <div class="score__bubble${note == null ? ' is-empty' : ''}" id="${prefix}Bubble"><span>${note ?? '?'}</span><small>/100</small></div>
      <div class="score__tier" id="${prefix}Tier">${tierHtml(note)}</div>
    </div>
    <div class="score__ctrl">
      <input type="range" class="range" min="0" max="100" step="1" value="${v}" id="${prefix}Range" style="--v:${v}%" aria-label="Note sur 100">
      <input type="number" class="input score__num" min="0" max="100" inputmode="numeric" value="${note ?? ''}" id="${prefix}Num" aria-label="Note sur 100">
    </div>`;
}
function bindScore(prefix, onChange) {
  const range = $(`#${prefix}Range`), numIn = $(`#${prefix}Num`), bubble = $(`#${prefix}Bubble`), tier = $(`#${prefix}Tier`);
  const paint = n => {
    range.value = n;
    range.style.setProperty('--v', `${n}%`);
    numIn.value = n;
    bubble.classList.remove('is-empty');
    $('span', bubble).textContent = n;
    tier.innerHTML = tierHtml(n);
  };
  range.addEventListener('input', () => { paint(+range.value); onChange(+range.value, false); });
  range.addEventListener('change', () => onChange(+range.value, true));
  numIn.addEventListener('change', () => {
    if (numIn.value === '') return;
    const n = clamp(Math.round(+numIn.value || 0), 0, 100);
    paint(n);
    onChange(n, true);
  });
}

// ---------- Vignettes photo ----------
function renderThumbs(el, paths, { busy = 0, onFiles, onOpen }) {
  el.innerHTML = paths.map((p, i) => `<button type="button" class="thumb" data-i="${i}" aria-label="Voir la photo ${i + 1}"><img alt="" data-path="${esc(p)}"></button>`).join('')
    + Array.from({ length: busy }, () => '<div class="thumb thumb--busy"></div>').join('')
    + `<label class="thumb thumb--add"><span>${ico('camera')}Photo</span><input type="file" accept="image/*" multiple hidden></label>`;
  $$('img[data-path]', el).forEach(img => setImg(img, img.dataset.path));
  $('input[type=file]', el).addEventListener('change', e => {
    const files = [...e.target.files];
    e.target.value = '';
    if (files.length) onFiles(files);
  });
  el.onclick = e => {
    const b = e.target.closest('button.thumb');
    if (b) onOpen(+b.dataset.i);
  };
}

// ---------- Ajouter une adresse ----------
function typeSegHtml(type) {
  return Object.entries(TYPES).map(([k, t]) => `<button type="button" data-type="${k}" class="${k === type ? 'is-active' : ''}">${ico(k)} ${t.label}</button>`).join('');
}

function openAdd() {
  leaveSheet();
  const d = state.draft = {
    id: uid(), type: state.filter === 'glacier' ? 'glacier' : 'resto', typeTouched: false, nomTouched: false,
    nom: '', adresse: '', ville: '', lat: null, lng: null, note: DEFAULT_NOTE, date: '', photos: [],
  };
  $('#sheetBody').innerHTML = `
    <h2 class="title">Nouvelle adresse</h2>
    <p class="lead">Bop to the top : cherche le lieu, mets ta note, c’est réglé !</p>
    <div class="seg" id="dType">${typeSegHtml(d.type)}</div>
    <div class="card">
      <p class="card__label">Où ?</p>
      <div id="dSearch"></div>
      <p class="hint">Introuvable ? Touche la carte pour poser le point.</p>
      <div id="dPicked"></div>
      <label class="field" style="margin:12px 0 0"><span>Nom affiché sur la carte</span><input id="dNom" maxlength="80" placeholder="Ex. Chez Sharpay" autocomplete="off"></label>
    </div>
    <div class="card">
      <p class="card__label">La note <em>sur 100</em></p>
      ${scoreHtml('d', d.note)}
    </div>
    <div class="card">
      <p class="card__label">Date de la visite <em>facultatif</em></p>
      <input type="date" class="input" id="dDate">
    </div>
    <div class="card">
      <p class="card__label">Souvenirs <em>facultatif</em></p>
      <div class="thumbs" id="dThumbs"></div>
    </div>
    <button class="btn btn--primary btn--big" id="dSave" disabled>${ico('plus')} Ajouter à la carte</button>
    <p class="hint" id="dMissing" style="text-align:center"></p>`;

  $('#dType').addEventListener('click', e => {
    const b = e.target.closest('[data-type]');
    if (!b) return;
    d.typeTouched = true;
    setDraftType(b.dataset.type);
  });
  mountSearch($('#dSearch'), { autofocus: true, onPick: pickDraft });
  $('#dNom').addEventListener('input', e => { d.nom = e.target.value; d.nomTouched = true; refreshDraftMarker(); validateDraft(); });
  bindScore('d', n => { d.note = n; });
  $('#dDate').addEventListener('change', e => { d.date = e.target.value; });
  renderDraftThumbs();
  $('#dSave').addEventListener('click', saveDraft);
  validateDraft();
  showSheet('add');
  $('#map').classList.add('is-picking');
}

function setDraftType(type) {
  const d = state.draft;
  d.type = type;
  $('#dType').innerHTML = typeSegHtml(type);
  refreshDraftMarker();
}

function pickDraft(it) {
  const d = state.draft;
  if (!d) return;
  d.adresse = it.adresse || '';
  d.ville = it.ville || '';
  if (it.poi && it.nom && (!d.nomTouched || !d.nom.trim())) { d.nom = it.nom; $('#dNom').value = it.nom; }
  if (it.kind && !d.typeTouched) setDraftType(it.kind);
  placeDraft(it.lat, it.lng, { fly: true });
  if (it.fromGmaps) reverse(it.lat, it.lng).then(r => { if (r && state.draft === d) { d.adresse = r.adresse; d.ville = r.ville; renderPicked(); } });
  if (!d.nom.trim()) setTimeout(() => $('#dNom') && $('#dNom').focus(), 50);
}

function placeDraft(lat, lng, { fly = false, fromClick = false } = {}) {
  const d = state.draft;
  if (!d) return;
  d.lat = lat;
  d.lng = lng;
  refreshDraftMarker();
  if (fly) flyToVisible([lat, lng], Math.max(map.getZoom(), 17));
  if (fromClick) {
    d.adresse = '';
    reverse(lat, lng).then(r => {
      if (!r || state.draft !== d || d.lat !== lat) return;
      d.adresse = r.adresse;
      d.ville = r.ville;
      if (r.poi && r.nom && !d.nomTouched) { d.nom = r.nom; $('#dNom').value = r.nom; refreshDraftMarker(); validateDraft(); }
      if (r.kind && !d.typeTouched) setDraftType(r.kind);
      renderPicked();
    });
  }
  renderPicked();
  validateDraft();
}

function refreshDraftMarker() {
  const d = state.draft;
  if (!d || d.lat == null) return;
  const icon = pinIcon({ ...d, photos: [] }, { draft: true, label: d.nom.trim() || 'Ici ?' });
  if (!draftMarker) {
    draftMarker = L.marker([d.lat, d.lng], { icon, draggable: true, zIndexOffset: 5000, keyboard: false }).addTo(map);
    draftMarker.on('dragend', () => { const ll = draftMarker.getLatLng(); if (state.draft) { state.draft.lat = ll.lat; state.draft.lng = ll.lng; } });
  } else {
    draftMarker.setLatLng([d.lat, d.lng]);
    draftMarker.setIcon(icon);
  }
}

function renderPicked() {
  const d = state.draft, box = $('#dPicked');
  if (!d || !box) return;
  box.innerHTML = d.lat == null ? '' : `
    <div class="picked">
      ${ico('pin')}
      <span class="picked__txt"><b>${esc(d.adresse || 'Point posé sur la carte')}</b><small>Pas tout à fait au bon endroit ? Fais glisser l’épingle jaune.</small></span>
    </div>`;
}

function validateDraft() {
  const d = state.draft, btn = $('#dSave');
  if (!d || !btn) return;
  const missing = [d.lat == null && 'l’emplacement', !d.nom.trim() && 'le nom'].filter(Boolean);
  btn.disabled = missing.length > 0;
  $('#dMissing').textContent = missing.length ? `Il manque ${missing.join(' et ')}.` : '';
}

function renderDraftThumbs(busy = 0) {
  const d = state.draft, el = $('#dThumbs');
  if (!d || !el) return;
  renderThumbs(el, d.photos.map(p => p.path), {
    busy,
    onFiles: async files => {
      renderDraftThumbs(files.length);
      for (const f of files) {
        try {
          const blob = await compress(f);
          const path = newPhotoPath(d.id);
          urlCache.set(path, URL.createObjectURL(blob));
          d.photos.push({ path, blob });
        } catch (e) { console.warn(e); toast('Cette photo n’a pas pu être lue'); }
      }
      if (state.draft === d) renderDraftThumbs();
    },
    onOpen: i => { const u = urlCache.get(d.photos[i].path); if (u) window.open(u, '_blank'); },
  });
}

async function saveDraft() {
  const d = state.draft;
  if (!d || d.lat == null || !d.nom.trim()) return;
  const btn = $('#dSave');
  btn.disabled = true;
  const p = normalize({
    id: d.id, type: d.type, nom: d.nom.trim(), adresse: d.adresse, ville: d.ville,
    lat: d.lat, lng: d.lng, note: d.note, date: d.date || null, photos: [], maj: Date.now(),
  });
  for (const ph of d.photos) { await storePhoto(ph.path, ph.blob); p.photos.push(ph.path); }
  d.photos = [];               // désormais rattachées au lieu
  state.places.push(p);
  persist(`➕ ${TYPES[p.type].label} ajouté : ${p.nom}`);
  clearDraft();
  state.sheet = null;
  renderAll();
  toast('Fabulous ! Adresse ajoutée ★');
  openPlace(p.id, { fly: false });
}

function clearDraft() {
  const d = state.draft;
  if (d) d.photos.forEach(ph => { const u = urlCache.get(ph.path); if (u) URL.revokeObjectURL(u); urlCache.delete(ph.path); });
  state.draft = null;
  if (draftMarker) { map.removeLayer(draftMarker); draftMarker = null; }
  $('#map').classList.remove('is-picking');
}

// ---------- Fiche d'un lieu ----------
function rankOf(p) {
  if (p.note == null) return null;
  return state.places.filter(x => x.type === p.type && x.note != null && x.note > p.note).length + 1;
}

function openPlace(id, { fly = true } = {}) {
  const p = getPlace(id);
  if (!p) return;
  leaveSheet();
  state.selectedId = id;
  renderPlaceCard(p);
  showSheet('place', id);
  renderMarkers();
  history.replaceState(null, '', '#' + id);
  if (fly && hasCoords(p)) flyToVisible([p.lat, p.lng], Math.max(map.getZoom(), 15));
  if (!hasCoords(p)) startRelocate(id);
}

function renderPlaceCard(p) {
  const t = TYPES[p.type], other = p.type === 'resto' ? 'glacier' : 'resto';
  const rank = rankOf(p);
  const body = $('#sheetBody');
  const scroll = body.scrollTop;
  body.innerHTML = `
    <div class="place-head"><span class="sticker sticker--${p.type}">${ico(p.type)} ${t.label}</span><span class="place-rank" id="pRank">${rank ? `n°${rank} des ${t.plural} !` : ''}</span></div>
    <input class="title-input" id="pNom" value="${esc(p.nom)}" maxlength="80" aria-label="Nom du lieu" autocomplete="off">
    <p class="addr">${ico('pin')}<span id="pAddr">${p.adresse ? esc(p.adresse) : 'Adresse inconnue'}</span></p>
    <div class="place-links">
      <a class="btn btn--small btn--gold" href="${gmapsUrl(p)}" target="_blank" rel="noopener">${ico('map')} Google Maps</a>
      ${hasCoords(p) ? `<button class="btn btn--small" id="pReloc" type="button">${ico('pin')} Ajuster le point</button>` : ''}
    </div>
    ${p.aVerifier ? `
      <div class="verif">
        <span>Ce point a été placé au plus près, sans certitude. C’est bien là ?</span>
        <div class="row"><button class="btn btn--small btn--primary" id="pVerifOk" type="button">${ico('check')} C’est bon</button><button class="btn btn--small" id="pVerifFix" type="button">Corriger</button></div>
      </div>` : ''}
    <div id="pRelocBox"></div>
    <div class="card">
      <p class="card__label">La note <em>sur 100</em></p>
      ${scoreHtml('p', p.note)}
    </div>
    <div class="card">
      <p class="card__label">Date de la visite <em>${p.date ? esc(fmtDate(p.date)) : 'facultatif'}</em></p>
      <div class="date-row">
        <input type="date" class="input" id="pDate" value="${esc(p.date || '')}" aria-label="Date de la visite">
        ${p.date ? '<button class="btn btn--small btn--ghost" id="pDateClear" type="button">Effacer</button>' : ''}
      </div>
    </div>
    <div class="card">
      <p class="card__label">Souvenirs <em>${p.photos.length ? plural(p.photos.length, 'photo', 'photos') : 'aucune pour l’instant'}</em></p>
      <div class="thumbs" id="pThumbs"></div>
    </div>
    <div class="place-foot">
      <button class="btn btn--small" id="pType" type="button">${ico('swap')} C’est un ${TYPES[other].label.toLowerCase()}</button>
      <button class="btn btn--small btn--danger-soft" id="pDel" type="button">${ico('trash')} Supprimer</button>
    </div>
    ${p.maj ? `<p class="meta">Modifié le ${new Date(p.maj).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>` : ''}`;
  body.scrollTop = scroll;

  const id = p.id;
  const cur = () => getPlace(id);
  let nameTimer;
  $('#pNom').addEventListener('input', e => {
    clearTimeout(nameTimer);
    nameTimer = setTimeout(() => {
      const q = cur(), v = e.target.value.trim();
      if (!q || !v || v === q.nom) return;
      q.nom = v;
      touch(q);
      persist(`✏️ Nom : ${v}`);
      renderMarkers();
    }, 500);
  });
  bindScore('p', (n, final) => {
    if (!final) return;
    const q = cur();
    if (!q || q.note === n) return;
    q.note = n;
    touch(q);
    persist(`⭐ ${q.nom} : ${n}/100`);
    renderMarkers();
    if ($('#rank').classList.contains('is-open')) renderRank();
    const r = rankOf(q);
    $('#pRank').textContent = r ? `n°${r} des ${TYPES[q.type].plural} !` : '';
  });
  $('#pDate').addEventListener('change', e => {
    const q = cur();
    q.date = e.target.value || null;
    touch(q);
    persist(`📅 Date : ${q.nom}`);
    renderPlaceCard(q);
  });
  $('#pDateClear')?.addEventListener('click', () => {
    const q = cur();
    q.date = null;
    touch(q);
    persist(`📅 Date retirée : ${q.nom}`);
    renderPlaceCard(q);
  });
  const thumbs = $('#pThumbs');
  const drawThumbs = (busy = 0) => renderThumbs(thumbs, cur().photos, {
    busy,
    onFiles: async files => {
      drawThumbs(files.length);
      await addPhotos(id, files);
      if (state.sheet && state.sheet.id === id) renderPlaceCard(cur());
    },
    onOpen: i => openLightbox(id, i),
  });
  drawThumbs();
  $('#pReloc')?.addEventListener('click', () => startRelocate(id));
  $('#pVerifOk')?.addEventListener('click', () => {
    const q = cur();
    q.aVerifier = false;
    touch(q);
    persist(`✅ Position validée : ${q.nom}`);
    renderMarkers();
    renderPlaceCard(q);
    toast('Parfait ★');
  });
  $('#pVerifFix')?.addEventListener('click', () => startRelocate(id));
  $('#pType').addEventListener('click', () => {
    const q = cur();
    q.type = q.type === 'resto' ? 'glacier' : 'resto';
    touch(q);
    persist(`🔁 ${q.nom} : ${TYPES[q.type].label}`);
    renderAll();
    renderPlaceCard(q);
  });
  $('#pDel').addEventListener('click', () => deletePlace(id));
}

function startRelocate(id) {
  const p = getPlace(id);
  const box = $('#pRelocBox');
  if (!p || !box) return;
  state.relocating = id;
  box.className = 'card reloc';
  box.innerHTML = `
    <p class="card__label">${hasCoords(p) ? 'Ajuster l’emplacement' : 'Placer ce lieu sur la carte'}</p>
    <div id="pSearch"></div>
    <p class="hint">Cherche le lieu ou touche la carte${hasCoords(p) ? ', ou fais glisser l’épingle' : ''}.</p>
    <div class="row"><button class="btn btn--small" id="pRelocDone" type="button">Terminer ✓</button></div>`;
  mountSearch($('#pSearch'), {
    initial: hasCoords(p) ? '' : [p.nom, p.adresse || p.ville].filter(Boolean).join(' '),
    autofocus: true,
    onPick: it => { setLocation(id, it, { fromSearch: true }); stopRelocate(); },
  });
  $('#pRelocDone').addEventListener('click', () => stopRelocate());
  $('#map').classList.add('is-picking');
  renderMarkers();
  box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function stopRelocate() {
  const id = state.relocating;
  if (!id) return;
  state.relocating = null;
  $('#map').classList.remove('is-picking');
  renderMarkers();
  const p = getPlace(id);
  if (p && state.sheet && state.sheet.id === id) renderPlaceCard(p);
}

function setLocation(id, loc, { fromSearch = false, fromClick = false, fromDrag = false } = {}) {
  const p = getPlace(id);
  if (!p) return;
  p.lat = loc.lat;
  p.lng = loc.lng;
  if (fromSearch) {
    if (loc.adresse) p.adresse = loc.adresse;
    if (loc.ville) p.ville = loc.ville;
  }
  p.aVerifier = false;
  touch(p);
  persist(`📍 Emplacement : ${p.nom}`);
  renderMarkers();
  renderCounts();
  if (!fromDrag) flyToVisible([p.lat, p.lng], Math.max(map.getZoom(), 16));
  if ((fromClick || fromDrag) && !p.adresse) {
    reverse(p.lat, p.lng).then(r => {
      if (!r || p.adresse) return;
      p.adresse = r.adresse;
      p.ville = p.ville || r.ville;
      touch(p);
      persist();
      const a = $('#pAddr');
      if (a && state.sheet && state.sheet.id === id) a.textContent = p.adresse;
    });
  }
  toast('Point placé');
}

async function deletePlace(id) {
  const p = getPlace(id);
  if (!p) return;
  const ok = await ask(`Supprimer « ${p.nom} » ? Pas de retour en arrière, même pour Sharpay.`, 'Supprimer');
  if (!ok) return;
  state.places = state.places.filter(x => x.id !== id);
  lsAdd(LS.deleted, id);
  p.photos.forEach(forgetPhoto);
  persist(`🗑️ Supprimé : ${p.nom}`);
  closeSheet();
  renderAll();
  toast('Adresse supprimée');
}

// ---------- Lieux à placer ----------
function openToPlace() {
  leaveSheet();
  const list = state.places.filter(p => !hasCoords(p));
  if (!list.length) return closeSheet();
  $('#sheetBody').innerHTML = `
    <h2 class="title">À placer sur la carte</h2>
    <p class="lead">${plural(list.length, 'adresse n’a', 'adresses n’ont')} pas encore de point. Je les place toutes d’un coup, ou tu les places une par une.</p>
    <button class="btn btn--primary btn--big" id="autoPlace" type="button">${ico('pin')} Tout placer</button>
    <div class="progress" id="autoProg" hidden><i></i></div>
    <p class="hint" id="autoStatus" style="text-align:center"></p>
    <ul class="toplace-list">${list.map(p => `
      <li><span><b>${esc(p.nom)}</b><small>${esc([p.adresse, p.ville].filter(Boolean).join(', ') || 'Adresse inconnue')}${p.note != null ? ` · ${p.note}/100` : ''}</small></span>
      <button class="btn btn--small" data-id="${p.id}" type="button">Placer</button></li>`).join('')}
    </ul>`;
  $('#autoPlace').addEventListener('click', autoPlaceAll);
  $('.toplace-list').addEventListener('click', e => {
    const b = e.target.closest('[data-id]');
    if (b) openPlace(b.dataset.id);
  });
  showSheet('toplace');
}

/* Trouve la position d'un lieu :
   1. son adresse dans la Base Adresse Nationale (au numéro près),
   2. le lieu lui-même par son nom dans OpenStreetMap, près de l'adresse ou dans sa ville,
   3. à défaut, le centre de sa ville (en pointillés, à corriger). */
async function locatePlace(p) {
  let pos = null, sure = false, city = null;
  if (p.adresse) {
    const q = /\b\d{5}\b/.test(p.adresse) || !p.ville ? p.adresse : `${p.adresse} ${p.ville}`;
    const r = (await banSearch(q, { limit: 1, autocomplete: 0 }).catch(() => []))[0];
    if (r && r.score >= 0.45) { pos = r; sure = r.hn; }
  }
  if (!sure && p.ville) {
    city = (await banSearch(p.ville, { limit: 1, autocomplete: 0, type: 'municipality' }).catch(() => []))[0] || null;
  }
  if (!sure) {
    const near = pos || city;
    let found = await photonSearch(`${p.nom} ${p.ville || ''}`.trim(), near).catch(() => []);
    if (!found.some(f => f.poi)) found = await nominatimSearch(`${p.nom} ${p.ville || ''}`.trim()).catch(() => []);
    const ok = found.filter(f => f.poi && sameName(p.nom, f.nom) && (!near || distM(f, near) < (pos ? 600 : 12000)));
    const best = ok.find(f => f.kind === p.type) || ok[0];
    if (best) {
      pos = best;
      sure = true;
      if (!p.adresse && best.adresse) p.adresse = best.adresse;
    }
  }
  if (!pos && city) pos = city;
  if (!pos && p.ville) { // la Base Adresse ne répond pas : le centre de la ville via OpenStreetMap
    const c = (await photonSearch(p.ville, null).catch(() => [])).find(f => !f.poi);
    if (c) pos = c;
  }
  if (!pos) return false;
  p.lat = pos.lat;
  p.lng = pos.lng;
  if (!p.ville && pos.ville) p.ville = pos.ville;
  p.aVerifier = !sure;
  touch(p);
  return true;
}

async function autoPlaceAll() {
  const list = state.places.filter(p => !hasCoords(p));
  const btn = $('#autoPlace'), status = $('#autoStatus'), prog = $('#autoProg');
  btn.disabled = true;
  prog.hidden = false;
  let ok = 0;
  for (const [i, p] of list.entries()) {
    status.textContent = `${i + 1}/${list.length} · ${p.nom}`;
    try { if (await locatePlace(p)) ok++; } catch (e) { console.warn(p.nom, e); }
    $('i', prog).style.width = `${Math.round(((i + 1) / list.length) * 100)}%`;
    if (ok && (i % 5 === 4)) { renderMarkers(); renderCounts(); }
  }
  if (ok) persist(`📍 Placement automatique (${ok})`);
  renderAll();
  fitAll();
  const doubt = list.filter(p => hasCoords(p) && p.aVerifier).length;
  const left = list.length - ok;
  toast(ok ? `${plural(ok, 'lieu placé', 'lieux placés')}${doubt ? ` · ${doubt} à vérifier (pointillés)` : ' ★'}${left ? ` · ${left} introuvable${left > 1 ? 's' : ''}` : ''}` : 'La recherche ne répond pas, réessaie dans un moment', 6000);
  if (state.places.some(p => !hasCoords(p))) openToPlace(); else closeSheet();
}

// ---------- Classement ----------
function openRank() {
  if (isMobile() && state.sheet) closeSheet();
  if (state.filter !== 'tout') state.rankTab = state.filter;
  renderRank();
  const r = $('#rank');
  r.classList.add('is-open');
  r.setAttribute('aria-hidden', 'false');
  document.body.classList.add('rank-open');
}
function closeRank() {
  const r = $('#rank');
  r.classList.remove('is-open');
  r.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('rank-open');
}
function renderRank() {
  $$('#rankTabs [data-rank]').forEach(b => b.classList.toggle('is-active', b.dataset.rank === state.rankTab));
  const list = state.places
    .filter(p => (state.rankTab === 'tout' || p.type === state.rankTab) && p.note != null)
    .sort((a, b) => b.note - a.note || a.nom.localeCompare(b.nom, 'fr'));
  let prev = null, rank = 0;
  $('#rankList').innerHTML = list.length ? list.map((p, i) => {
    if (p.note !== prev) { rank = i + 1; prev = p.note; }
    const medal = rank <= 3;
    const sub = [p.ville || shortAddr(p.adresse), p.date && fmtDate(p.date), p.photos.length ? plural(p.photos.length, 'photo', 'photos') : ''].filter(Boolean).join(' · ');
    return `<li><button class="rank-item" data-id="${p.id}" type="button">
      <span class="rank-pos${medal ? ` rank-pos--${rank}` : ''}">${rank}</span>
      <span class="rank-txt"><b>${state.rankTab === 'tout' ? ico(p.type) : ''}${esc(p.nom)}</b><small>${esc(sub) || '&nbsp;'}</small></span>
      <span class="rank-score">${p.note}</span>
    </button></li>`;
  }).join('') : `<li class="rank-empty">Personne sur le podium pour l’instant…</li>`;
}

// ---------- Visionneuse ----------
let lb = null;
function openLightbox(id, i) {
  const p = getPlace(id);
  if (!p || !p.photos.length) return;
  lb = { id, i };
  $('#lightbox').hidden = false;
  showLb();
}
function showLb() {
  const p = lb && getPlace(lb.id);
  if (!p || !p.photos.length) return closeLightbox();
  lb.i = (lb.i + p.photos.length) % p.photos.length;
  setImg($('.lb__img'), p.photos[lb.i]);
  $('.lb__cap').textContent = `${p.nom} · ${lb.i + 1}/${p.photos.length}${p.date ? ' · ' + fmtDate(p.date) : ''}`;
  $$('.lb__nav').forEach(b => { b.hidden = p.photos.length < 2; });
}
function closeLightbox() { $('#lightbox').hidden = true; lb = null; }
async function deleteCurrentPhoto() {
  const p = lb && getPlace(lb.id);
  if (!p) return;
  if (!(await ask('Retirer cette photo souvenir ?', 'Retirer'))) return;
  const [path] = p.photos.splice(lb.i, 1);
  forgetPhoto(path);
  touch(p);
  persist(`🗑️ Photo retirée : ${p.nom}`);
  renderMarkers();
  if (state.sheet && state.sheet.id === p.id) renderPlaceCard(p);
  if (p.photos.length) showLb(); else closeLightbox();
}

// ---------- Coulisses (GitHub) ----------
function openSettings() {
  const c = gh.cfg() || gh.guess();
  $('#ghOwner').value = c.owner || '';
  $('#ghRepo').value = c.repo || '';
  $('#ghBranch').value = c.branch || 'main';
  $('#ghToken').value = '';
  $('#linkRow').hidden = !gh.ready();
  $('#ghToken').placeholder = gh.ready() ? 'Jeton enregistré ✓ (laisser vide pour le garder)' : 'github_pat_…';
  $('#ghSyncNow').hidden = !gh.ready();
  $('#ghForget').hidden = !gh.ready();
  setSync(state.sync);
  $('#settings').hidden = false;
}
async function saveSettings() {
  const prev = gh.cfg() || {};
  const cfg = {
    owner: $('#ghOwner').value.trim(),
    repo: $('#ghRepo').value.trim(),
    branch: $('#ghBranch').value.trim() || 'main',
    token: $('#ghToken').value.trim() || prev.token,
  };
  if (!cfg.owner || !cfg.repo || !cfg.token) return toast('Il manque le compte, le dépôt ou le jeton');
  const btn = $('#ghSave');
  btn.disabled = true;
  btn.textContent = 'Vérification…';
  try {
    const r = await fetch(`https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}`, {
      headers: { Authorization: `Bearer ${cfg.token}`, Accept: 'application/vnd.github+json' }, cache: 'no-store',
    });
    if (r.status === 401) throw new Error('GitHub refuse ce jeton (expiré ou mal copié)');
    if (r.status === 404) throw new Error('Dépôt introuvable avec ce jeton');
    if (!r.ok) throw new Error(`GitHub répond ${r.status}`);
    const j = await r.json();
    if (j.permissions && j.permissions.push === false) throw new Error('Ce jeton ne peut pas écrire dans le dépôt');
    lsSet(LS.gh, cfg);
    $('#settings').hidden = true;
    let ok;
    if (lsGet(LS.pending, false) || lsGet(LS.queue, []).length) { toast('Envoi vers GitHub…'); ok = await push(); }
    else if ((ok = await pull())) setSync('ok');
    if (ok) toast('Relié à GitHub, tout est enregistré ! We’re all in this together', 4000);
  } catch (e) {
    toast(e.message || 'Connexion impossible', 4000);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Tester et enregistrer';
  }
}
async function syncNow() {
  $('#settings').hidden = true;
  if (lsGet(LS.pending, false) || lsGet(LS.queue, []).length) { if (await push()) toast('Envoyé sur GitHub ✓'); }
  else if (await pull()) { setSync('ok'); toast('À jour ✓'); }
  else setSync('error', 'lecture impossible');
}
function forgetToken() {
  const c = gh.cfg();
  if (c) lsSet(LS.gh, { ...c, token: '' });
  $('#settings').hidden = true;
  setSync(lsGet(LS.pending, false) ? 'local' : 'idle');
  toast('Jeton oublié sur cet appareil');
}
function exportJson() {
  const blob = new Blob([serialize(state.places)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'lieux.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
async function importJson(file) {
  try {
    const { lieux } = parseData(await file.text());
    let added = 0, updated = 0;
    for (const p of lieux) {
      const i = state.places.findIndex(x => x.id === p.id);
      const item = { ...p, maj: Date.now() };
      if (i >= 0) { state.places[i] = item; updated++; } else { state.places.push(item); added++; }
    }
    persist(`⬆️ Import (${added} ajout${added > 1 ? 's' : ''})`);
    renderAll();
    fitAll();
    $('#settings').hidden = true;
    toast(`${plural(added, 'lieu ajouté', 'lieux ajoutés')}, ${updated} mis à jour`);
  } catch (e) {
    console.warn(e);
    toast('Ce fichier ne ressemble pas à une liste de lieux');
  }
}

// ---------- Ma position ----------
function locateMe() {
  if (!navigator.geolocation) return toast('Géolocalisation indisponible');
  const btn = $('#btnLocate');
  btn.classList.add('is-busy');
  navigator.geolocation.getCurrentPosition(pos => {
    btn.classList.remove('is-busy');
    const ll = [pos.coords.latitude, pos.coords.longitude];
    if (!meMarker) {
      meMarker = L.marker(ll, {
        icon: L.divIcon({ className: 'pin-anchor', iconSize: [0, 0], html: '<div class="me-dot" style="position:absolute;transform:translate(-50%,-50%)"></div>' }),
        interactive: false, keyboard: false, zIndexOffset: -100,
      }).addTo(map);
    } else meMarker.setLatLng(ll);
    map.flyTo(ll, Math.max(map.getZoom(), 15), { duration: .8 });
  }, () => {
    btn.classList.remove('is-busy');
    toast('Position introuvable');
  }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
}

// ---------- Interface ----------
function bindGrab(panel, close) {
  const grab = $('.sheet__grab', panel);
  let y0 = null;
  grab.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; }, { passive: true });
  grab.addEventListener('touchend', e => {
    if (y0 != null && e.changedTouches[0].clientY - y0 > 40) close();
    y0 = null;
  });
}

function bindUI() {
  $$('[data-ico]').forEach(el => { if (!el.querySelector('svg.ico')) el.insertAdjacentHTML('afterbegin', ico(el.dataset.ico)); });
  $$('[data-filter]').forEach(b => b.addEventListener('click', () => setFilter(b.dataset.filter)));
  $('#btnToPlace').addEventListener('click', openToPlace);
  $('#btnRank').addEventListener('click', () => ($('#rank').classList.contains('is-open') ? closeRank() : openRank()));
  $('#btnSync').addEventListener('click', openSettings);
  $('#btnAdd').addEventListener('click', openAdd);
  $('[data-action="add"]').addEventListener('click', openAdd);
  $('#btnLocate').addEventListener('click', locateMe);
  $$('[data-close]').forEach(b => b.addEventListener('click', () => {
    const w = b.dataset.close;
    if (w === 'sheet') closeSheet();
    else if (w === 'rank') closeRank();
    else if (w === 'lightbox') closeLightbox();
    else if (w === 'relier') closeLink();
    else $('#' + w).hidden = true;
  }));
  $('#rankTabs').addEventListener('click', e => {
    const b = e.target.closest('[data-rank]');
    if (!b) return;
    state.rankTab = b.dataset.rank;
    renderRank();
  });
  $('#rankList').addEventListener('click', e => {
    const b = e.target.closest('[data-id]');
    if (!b) return;
    if (isMobile()) closeRank();
    openPlace(b.dataset.id);
  });
  $('#ghSave').addEventListener('click', saveSettings);
  $('#ghSyncNow').addEventListener('click', syncNow);
  $('#ghForget').addEventListener('click', forgetToken);
  $('#btnExport').addEventListener('click', exportJson);
  $('#importFile').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) importJson(f); });
  $('#settings').addEventListener('click', e => { if (e.target.id === 'settings') $('#settings').hidden = true; });

  $('.lb__prev').addEventListener('click', () => { lb.i--; showLb(); });
  $('.lb__next').addEventListener('click', () => { lb.i++; showLb(); });
  $('.lb__del').addEventListener('click', deleteCurrentPhoto);
  $('#lightbox').addEventListener('click', e => { if (e.target.id === 'lightbox') closeLightbox(); });
  let tx = null;
  $('#lightbox').addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  $('#lightbox').addEventListener('touchend', e => {
    if (tx == null || !lb) return;
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) { lb.i += dx < 0 ? 1 : -1; showLb(); }
    tx = null;
  });

  bindGrab($('#sheet'), closeSheet);
  bindGrab($('#rank'), closeRank);

  document.addEventListener('keydown', e => {
    if (!$('#lightbox').hidden) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') { lb.i--; showLb(); }
      if (e.key === 'ArrowRight') { lb.i++; showLb(); }
      return;
    }
    if (e.key !== 'Escape') return;
    if (!$('#confirm').hidden) return $('#confirmNo').click();
    if (!$('#install').hidden) return void ($('#install').hidden = true);
    if (!$('#relier').hidden) return closeLink();
    if (!$('#settings').hidden) return void ($('#settings').hidden = true);
    if (state.relocating) return stopRelocate();
    if (state.sheet) return closeSheet();
    if ($('#rank').classList.contains('is-open')) closeRank();
  });
  window.addEventListener('online', () => { if (gh.ready() && lsGet(LS.pending, false)) push(); });
}

// ---------- Écran d'accueil ----------
let installEvt = null;
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isAndroid = () => /Android/i.test(navigator.userAgent);
const isInApp = () => /Instagram|FBAN|FBAV|FB_IAB|Snapchat|WhatsApp|Line\/|GSA\//i.test(navigator.userAgent);

const step = (icon, html) => `<li><span class="install__ico">${ico(icon)}</span><span>${html}</span></li>`;

function renderInstall() {
  const body = $('#installBody');
  if (!body) return;
  if (isStandalone()) {
    body.innerHTML = `<p class="install__done">${ico('check')} C’est fait : Fabulous est déjà sur ton écran d’accueil.</p>
      <div class="row row--end"><button class="btn btn--primary" data-close-install type="button">Super</button></div>`;
    return;
  }
  const oneTap = installEvt ? `
    <button class="btn btn--primary btn--big" id="installNow" type="button">${ico('phone')} Installer Fabulous</button>
    <p class="install__or">ou à la main :</p>` : '';
  let steps;
  if (isIOS()) {
    steps = `<ol class="install__steps">
      ${step('share', 'Touche <b>Partager</b>. Sur les iPhone récents, il se trouve dans le menu <b>⋯</b> à côté de l’adresse.')}
      ${step('addHome', 'Choisis <b>Sur l’écran d’accueil</b> (fais défiler la liste si besoin).')}
      ${step('check', 'Touche <b>Ajouter</b>. L’icône Fabulous apparaît avec tes applis.')}
    </ol>${isInApp() ? '<p class="hint">Tu es dans une autre appli : ouvre d’abord ce lien dans Safari.</p>' : ''}`;
  } else if (isAndroid()) {
    steps = `<ol class="install__steps">
      ${step('more', 'Ouvre le menu <b>⋮</b> du navigateur, en haut à droite.')}
      ${step('addHome', 'Choisis <b>Installer l’appli</b> ou <b>Ajouter à l’écran d’accueil</b>.')}
      ${step('check', 'Confirme. L’icône Fabulous apparaît avec tes applis.')}
    </ol>${isInApp() ? '<p class="hint">Tu es dans une autre appli : ouvre d’abord ce lien dans Chrome.</p>' : ''}`;
  } else {
    steps = `<div class="qrbox qrbox--small" id="installQr"></div>
    <p class="install__or">scanne avec l’appareil photo de ton téléphone : le guide s’ouvrira dessus</p>`;
  }
  body.innerHTML = oneTap + steps;
  if ($('#installQr')) drawQr($('#installQr'), installUrl());
  const b = $('#installNow');
  if (b) b.addEventListener('click', async () => {
    const evt = installEvt;
    installEvt = null;
    evt.prompt();
    const { outcome } = await evt.userChoice.catch(() => ({}));
    if (outcome === 'accepted') $('#install').hidden = true;
    else renderInstall();
  });
}

// QR codes dessinés sur place (bibliothèque chargée seulement quand il en faut un)
let qrLib = null;
const loadQr = () => qrLib || (qrLib = new Promise((ok, ko) => {
  const sc = document.createElement('script');
  sc.src = 'qrcode.js?v=7';
  sc.onload = () => ok(window.qrcode);
  sc.onerror = () => { qrLib = null; ko(new Error('qrcode.js')); };
  document.head.appendChild(sc);
}));
async function drawQr(el, text) {
  el.innerHTML = '<p class="hint" style="text-align:center">…</p>';
  try {
    const qrcode = await loadQr();
    const q = qrcode(0, 'M');
    q.addData(text);
    q.make();
    const n = q.getModuleCount(), m = 3, size = n + m * 2;
    let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + m} ${r + m}h1v1h-1z`;
    el.innerHTML = `<svg viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" role="img" aria-label="QR code"><rect width="${size}" height="${size}" fill="#fffaf2"/><path d="${d}" fill="#221b17"/></svg>`;
  } catch (e) {
    el.innerHTML = '<p class="hint" style="text-align:center">Impossible d’afficher le QR code.</p>';
  }
}
const installUrl = () => `${location.origin}${location.pathname}?installer`;

function openInstall() {
  $('#settings').hidden = true;
  renderInstall();
  $('#install').hidden = false;
}

function initInstall() {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) {
    navigator.serviceWorker.register('sw.js').catch(e => console.warn('Service worker', e));
  }
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    installEvt = e;
    if (!$('#install').hidden) renderInstall();
  });
  window.addEventListener('appinstalled', () => {
    installEvt = null;
    $('#install').hidden = true;
    toast('Fabulous est sur ton écran d’accueil ★', 4000);
  });
  $('#btnInstall').addEventListener('click', openInstall);
  $('#btnLink').addEventListener('click', openLink);
  $('#btnCopyToken').addEventListener('click', copyToken);
  $('#relier').addEventListener('click', e => { if (e.target.id === 'relier') closeLink(); });
  // Petit bouton discret en bas à gauche de la carte
  if (!isStandalone()) {
    const Ctl = L.Control.extend({
      options: { position: 'bottomleft' },
      onAdd() {
        const b = L.DomUtil.create('button', 'install-chip');
        b.type = 'button';
        b.title = 'Mettre Fabulous sur mon téléphone';
        b.setAttribute('aria-label', b.title);
        b.innerHTML = ico('phone');
        L.DomEvent.disableClickPropagation(b);
        L.DomEvent.on(b, 'click', openInstall);
        return b;
      },
    });
    new Ctl().addTo(map);
  }
  $('#installBody').addEventListener('click', e => { if (e.target.closest('[data-close-install]')) $('#install').hidden = true; });
  $('#install').addEventListener('click', e => { if (e.target.id === 'install') $('#install').hidden = true; });
  // Lien du QR code « Ajouter à mon téléphone » : …/?installer
  const params = new URLSearchParams(location.search);
  if (params.has('installer')) {
    params.delete('installer');
    const q = params.toString();
    history.replaceState(null, '', location.pathname + (q ? `?${q}` : '') + location.hash);
    openInstall();
  }
}

// ---------- Relier un autre appareil ----------
const b64url = str => b64encode(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64url = s => b64decode(s.replace(/-/g, '+').replace(/_/g, '/'));
const BRIDGE = 'fabgh';
const bridgePath = () => location.pathname.replace(/[^/]*$/, '');
function setBridge(cfg) { // l'icône de l'écran d'accueil (iPhone) récupère les cookies de Safari, pas son stockage
  if (location.protocol !== 'https:') return;
  document.cookie = `${BRIDGE}=${b64url(JSON.stringify(cfg))}; Max-Age=3600; Path=${bridgePath()}; Secure; SameSite=Strict`;
}
function clearBridge() { document.cookie = `${BRIDGE}=; Max-Age=0; Path=${bridgePath()}; Secure; SameSite=Strict`; }
function readBridge() {
  const m = document.cookie.match(new RegExp(`(?:^|; )${BRIDGE}=([\\w-]+)`));
  if (!m) return null;
  try { return JSON.parse(unb64url(m[1])); } catch { return null; }
}

function openLink() {
  const c = gh.cfg();
  if (!gh.ready()) return toast('Relie d’abord cet appareil à GitHub');
  $('#settings').hidden = true;
  const payload = b64url(JSON.stringify({ o: c.owner, r: c.repo, b: c.branch || 'main', t: c.token }));
  drawQr($('#relierQr'), `${location.origin}${location.pathname}#relier=${payload}`);
  $('#relier').hidden = false;
}
function closeLink() {
  $('#relier').hidden = true;
  $('#relierQr').innerHTML = ''; // le code ne reste pas affiché
}
async function copyToken() {
  const c = gh.cfg();
  if (!c || !c.token) return;
  try { await navigator.clipboard.writeText(c.token); toast('Jeton copié ★'); }
  catch { toast('Copie impossible sur ce navigateur'); }
}

/* Arrivée par le QR code « Relier mon téléphone » (…#relier=…) ou dans l'icône juste installée. */
function adoptLink() {
  const m = location.hash.match(/^#relier=([\w-]+)/);
  if (m) {
    history.replaceState(null, '', location.pathname + location.search);
    try {
      const c = JSON.parse(unb64url(m[1]));
      if (!c.t || !c.o || !c.r) throw new Error('incomplet');
      const cfg = { owner: c.o, repo: c.r, branch: c.b || 'main', token: c.t };
      lsSet(LS.gh, cfg);
      if (!isStandalone()) setBridge(cfg);
      return 'linked';
    } catch (e) {
      console.warn(e);
      return 'bad';
    }
  }
  const bridged = readBridge();
  if (bridged) {
    if (!gh.ready() && bridged.token) { lsSet(LS.gh, bridged); clearBridge(); return 'linked'; }
    if (isStandalone()) clearBridge();
  }
  return null;
}

// ---------- Démarrage ----------
async function boot() {
  initMap();
  bindUI();
  const link = adoptLink();
  initInstall();
  const local = lsGet(LS.data, null);
  const pending = lsGet(LS.pending, false);
  let remote = null;
  try { remote = (await loadRemote()).lieux; }
  catch (e) { console.warn('Lecture de data/lieux.json impossible', e); }

  if (remote && local && pending) state.places = mergeLists(remote, local.map(normalize), lsGet(LS.deleted, []), lsGet(LS.lastSync, 0));
  else if (remote) { state.places = remote; lsSet(LS.data, remote); lsSet(LS.lastSync, Date.now()); }
  else state.places = (local || []).map(normalize);

  renderAll();
  fitAll();

  if (gh.ready()) {
    if (pending || lsGet(LS.queue, []).length) push();
    else setSync(remote ? 'ok' : 'error', remote ? '' : 'lecture impossible');
  } else setSync(pending ? 'local' : 'idle');

  if (link === 'linked') {
    toast('Appareil relié à GitHub ★ tes ajouts seront enregistrés', 4500);
    if (!isStandalone() && (isIOS() || isAndroid()) && $('#install').hidden) openInstall();
  } else if (link === 'bad') toast('Ce code de liaison est illisible : réaffiche-le sur l’ordi', 5000);

  const id = decodeURIComponent(location.hash.slice(1));
  if (id && getPlace(id)) openPlace(id);
  else if (state.places.length && !state.places.some(hasCoords)) openToPlace();
}

boot();
})();
