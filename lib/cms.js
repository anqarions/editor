const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const WORKS_FILE = path.join(DATA_DIR, 'works.json');
const CMS_FILE = path.join(DATA_DIR, 'cms.json');
const TMP_CMS_FILE = '/tmp/editor-cms.json';
const CUSTOM_LOGO_FILE = path.join(DATA_DIR, 'custom-logo.bin');
const CUSTOM_LOGO_META = path.join(DATA_DIR, 'custom-logo.json');
const TMP_LOGO_FILE = '/tmp/editor-custom-logo.bin';
const TMP_LOGO_META = '/tmp/editor-custom-logo.json';
const MAX_LOGO_BYTES = 2 * 1024 * 1024;

const ASPECT_MAP = {
  '16 / 9': { ar: 16 / 9, wide: true, sq: false },
  '9 / 16': { ar: 9 / 16, wide: false, sq: false },
  '4 / 3': { ar: 4 / 3, wide: true, sq: false },
  '4 / 5': { ar: 4 / 5, wide: false, sq: false },
  '1 / 1': { ar: 1, wide: false, sq: true },
};

const ID_RE = /^[a-zA-Z0-9_-]{10,120}$/;
const YT_ID_RE = /^[a-zA-Z0-9_-]{11}$/;
const BANNED_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function cleanStr(val, max = 300) {
  return String(val ?? '').replace(/\r\n/g, '\n').trim().slice(0, max);
}

function parseYoutubeId(input) {
  const s = cleanStr(input, 500);
  if (!s) return null;
  if (YT_ID_RE.test(s)) return s;
  const m = s.match(/(?:youtu\.be\/|youtube\.com\/(?:shorts\/|embed\/|watch\?(?:[^#&]*&)*v=))([a-zA-Z0-9_-]{11})/);
  return m && YT_ID_RE.test(m[1]) ? m[1] : null;
}

function parseDriveId(input) {
  const s = cleanStr(input, 500);
  if (!s) return null;
  if (ID_RE.test(s)) return s;
  const m = s.match(/\/(?:file\/)?d\/([a-zA-Z0-9_-]{10,120})/) || s.match(/[?&]id=([a-zA-Z0-9_-]{10,120})/);
  return m && ID_RE.test(m[1]) ? m[1] : null;
}

function sanitizeHttpUrl(val) {
  const s = cleanStr(val, 600);
  if (!s) return '';
  try {
    const u = new URL(s);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return '';
    return u.toString();
  } catch {
    return '';
  }
}

function writeAtomic(filePath, obj) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), 'utf8');
  fs.renameSync(tmp, filePath);
}

function readJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function sanitizeWork(raw) {
  if (!raw || typeof raw !== 'object') return { error: 'Invalid work payload.' };
  const ytId = parseYoutubeId(raw.ytId || raw.youtubeUrl || '');
  const driveId = parseDriveId(raw.id);
  const id = driveId || (ytId ? `yt-${ytId}` : null);
  if (!id) return { error: 'Provide a YouTube URL/ID or Google Drive ID/URL.' };
  const name = cleanStr(raw.name, 140);
  if (!name) return { error: 'Work name is required.' };
  const folderPath = cleanStr(raw.folderPath, 120) || 'Creative Works';
  const aspect = ASPECT_MAP[raw.aspect] ? raw.aspect : (raw.wide ? '16 / 9' : raw.sq ? '1 / 1' : '9 / 16');
  const metrics = ASPECT_MAP[aspect];
  const wide = typeof raw.wide === 'boolean' ? raw.wide : metrics.wide;
  const sq = typeof raw.sq === 'boolean' ? raw.sq : metrics.sq;
  const bw = Boolean(raw.bw);
  const embedUrl = sanitizeHttpUrl(raw.embedUrl) || (ytId ? `https://www.youtube.com/embed/${ytId}` : `https://drive.google.com/file/d/${id}/preview`);
  const viewUrl = sanitizeHttpUrl(raw.viewUrl) || (ytId ? `https://youtu.be/${ytId}` : `https://drive.google.com/file/d/${id}/view`);
  return {
    work: {
      id,
      ...(ytId ? { ytId } : {}),
      ...(bw ? { bw: true } : {}),
      name,
      folderPath,
      aspect,
      ar: metrics.ar,
      wide,
      sq,
      embedUrl,
      viewUrl,
    },
  };
}

function sanitizeSite(raw, fallback) {
  if (!raw || typeof raw !== 'object') return { error: 'Invalid site payload.' };
  const s = { ...deepClone(fallback) };
  const textFields = [
    ['brandName', 80],
    ['heroNameTop', 40],
    ['heroNameBottom', 40],
    ['heroEyebrow', 140],
    ['heroLead', 60],
    ['heroEm', 40],
    ['heroTail', 80],
    ['heroPrimaryCta', 50],
    ['heroSecondaryCta', 50],
    ['creativeKicker', 60],
    ['creativeSub', 120],
    ['creativeCta', 60],
    ['workEyebrow', 80],
    ['collabEyebrow', 80],
    ['collabTitle', 120],
    ['footerLine1', 100],
    ['footerLine2', 100],
    ['pageTitle', 140],
    ['metaDesc', 320],
  ];
  for (const [k, max] of textFields) {
    if (k in raw) s[k] = cleanStr(raw[k], max);
  }
  if ('contactEmail' in raw) {
    const email = cleanStr(raw.contactEmail, 120);
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { error: 'Valid contact email is required.' };
    }
    s.contactEmail = email;
  }
  if (Array.isArray(raw.dotWords)) {
    const words = raw.dotWords.map((w) => cleanStr(w, 28)).filter(Boolean);
    if (words.length !== 6) return { error: 'Statement phrase must have exactly 6 words.' };
    s.dotWords = words;
  }
  if (Array.isArray(raw.services)) {
    const allowedLogos = new Set(['pr', 'ae', 'capcut', 'none']);
    const list = [];
    for (const item of raw.services.slice(0, 16)) {
      if (!item || typeof item !== 'object') continue;
      const label = cleanStr(item.label, 60);
      const logo = allowedLogos.has(item.logo) ? item.logo : 'none';
      if (label) list.push({ label, logo });
    }
    if (!list.length) return { error: 'At least one marquee service/tool item is required.' };
    s.services = list;
  }
  if (Array.isArray(raw.stickers)) {
    const palette = ['#d4f665', '#c4bff5', '#f6a072', '#9cc0f7', '#f7e26b', '#f2efe9'];
    const st = [];
    for (const item of raw.stickers.slice(0, 8)) {
      if (!item || typeof item !== 'object') continue;
      const label = cleanStr(item.label, 32);
      if (!label) continue;
      const color = /^#[0-9a-fA-F]{6}$/.test(String(item.color || '')) ? item.color : palette[st.length % palette.length];
      st.push({
        label,
        color,
        rot: Math.max(-25, Math.min(25, Number(item.rot) || 0)),
        x: Math.max(0, Math.min(92, Number(item.x) || 10)),
        y: Math.max(-10, Math.min(85, Number(item.y) || 10)),
        parallax: Math.max(-2, Math.min(2, Number(item.parallax) || 0.5)),
      });
    }
    if (st.length) s.stickers = st;
  }
  return { site: s };
}

function sanitizePicks(raw, fallback) {
  if (!raw || typeof raw !== 'object') return { error: 'Invalid picks payload.' };
  const parsePick = (v) => parseDriveId(v) || (parseYoutubeId(v) ? `yt-${parseYoutubeId(v)}` : null);
  const heroBg = parsePick(raw.heroBg) || fallback.heroBg;
  const reel = Array.isArray(raw.reel)
    ? raw.reel.map(parsePick).filter(Boolean).slice(0, 12)
    : [...fallback.reel];
  const capsules = Array.isArray(raw.capsules)
    ? raw.capsules.map(parsePick).filter(Boolean).slice(0, 2)
    : [...fallback.capsules];
  const owFills = Array.isArray(raw.owFills)
    ? raw.owFills.map(parsePick).filter(Boolean).slice(0, 8)
    : [...fallback.owFills];
  if (!reel.length) return { error: 'At least one Hero Reel / Motion Core clip is required.' };
  while (capsules.length < 2) capsules.push(reel[capsules.length % reel.length] || heroBg);
  if (!owFills.length) owFills.push(reel[0] || heroBg);
  return { picks: { heroBg, reel, capsules, owFills } };
}

function sanitizeJourneyActs(raw) {
  if (!Array.isArray(raw) || !raw.length) return { error: 'At least one career act is required.' };
  const acts = [];
  for (let i = 0; i < Math.min(raw.length, 12); i++) {
    const a = raw[i];
    if (!a || typeof a !== 'object') continue;
    const step = cleanStr(a.step, 8) || String(i + 1).padStart(2, '0');
    const label = cleanStr(a.label, 50);
    const title = cleanStr(a.title, 180);
    if (!label || !title) return { error: `Act ${i + 1}: label and title are required.` };
    const kicker = cleanStr(a.kicker, 60);
    const story = cleanStr(a.story, 500);
    const metrics = Array.isArray(a.metrics)
      ? a.metrics.map((m) => cleanStr(m, 60)).filter(Boolean).slice(0, 6)
      : [];
    const items = [];
    if (Array.isArray(a.items)) {
      for (const it of a.items.slice(0, 12)) {
        if (!it || typeof it !== 'object') continue;
        const name = cleanStr(it.name, 80);
        if (!name) continue;
        const role = cleanStr(it.role, 160);
        const chapter = cleanStr(it.chapter, 120);
        const links = [];
        if (Array.isArray(it.links)) {
          for (const pair of it.links.slice(0, 5)) {
            if (!Array.isArray(pair) || pair.length < 2) continue;
            const lbl = cleanStr(pair[0], 60);
            const href = sanitizeHttpUrl(pair[1]);
            if (lbl && href) links.push([lbl, href]);
          }
        }
        items.push({ name, role, links, chapter });
      }
    }
    acts.push({ step, label, kicker, title, story, metrics, items });
  }
  if (!acts.length) return { error: 'At least one valid career act is required.' };
  return { journeyActs: acts };
}

function sanitizeAbout(raw, fallback) {
  if (!raw || typeof raw !== 'object') return { error: 'Invalid about payload.' };
  const a = deepClone(fallback);
  const fields = [
    ['est', 100],
    ['name', 80],
    ['roles', 160],
    ['quote', 240],
    ['captionName', 80],
    ['captionSub', 60],
    ['closingLine', 240],
    ['closingCta', 120],
    ['title', 140],
    ['desc', 320],
  ];
  for (const [k, max] of fields) {
    if (k in raw) {
      const val = cleanStr(raw[k], max);
      if (val) a[k] = val;
    }
  }
  if (Array.isArray(raw.chapters)) {
    const chs = [];
    for (let i = 0; i < Math.min(raw.chapters.length, 12); i++) {
      const c = raw.chapters[i];
      if (!c || typeof c !== 'object') continue;
      const num = cleanStr(c.num, 8) || String(i + 1).padStart(2, '0');
      const id = cleanStr(c.id, 30).replace(/[^a-zA-Z0-9_-]/g, '') || `ch-${i + 1}`;
      const title = cleanStr(c.title, 80);
      if (!title) return { error: `Chapter ${i + 1} title is required.` };
      const paragraphs = Array.isArray(c.paragraphs)
        ? c.paragraphs.map((p) => cleanStr(p, 1800)).filter(Boolean).slice(0, 12)
        : [];
      if (!paragraphs.length) return { error: `Chapter "${title}" needs at least one paragraph.` };
      chs.push({ id, num, title, paragraphs });
    }
    if (!chs.length) return { error: 'About page needs at least one chapter.' };
    a.chapters = chs;
  }
  return { about: a };
}

function sanitizeGroupBlurbs(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { error: 'Invalid blurbs object.' };
  const out = {};
  for (const [k, v] of Object.entries(raw)) {
    if (BANNED_KEYS.has(k)) continue;
    const key = cleanStr(k, 120);
    const val = cleanStr(v, 400);
    if (key && val) out[key] = val;
  }
  return { groupBlurbs: out };
}

function deriveCategories(works, blurbs = {}) {
  const seen = new Set();
  const list = [];
  for (const w of Array.isArray(works) ? works : []) {
    const name = cleanStr(w?.folderPath, 120);
    if (!name || seen.has(name)) continue;
    seen.add(name);
    list.push({ name, blurb: cleanStr(blurbs[name] || '', 400) });
  }
  for (const [nameRaw, blurbRaw] of Object.entries(blurbs || {})) {
    if (BANNED_KEYS.has(nameRaw)) continue;
    const name = cleanStr(nameRaw, 120);
    if (!name || seen.has(name)) continue;
    seen.add(name);
    list.push({ name, blurb: cleanStr(blurbRaw, 400) });
  }
  return list;
}

function syncBlurbsFromCategories(categories) {
  const out = {};
  for (const c of categories) {
    if (c && c.name && c.blurb) out[c.name] = c.blurb;
  }
  return out;
}

function ensureCategoryExists(content, name) {
  const clean = cleanStr(name, 120);
  if (!clean) return;
  if (!Array.isArray(content.categories)) content.categories = deriveCategories(content.works, content.groupBlurbs);
  if (!content.categories.some((c) => c.name === clean)) {
    content.categories.push({ name: clean, blurb: cleanStr(content.groupBlurbs?.[clean] || '', 400) });
  }
}

function sanitizeCategory(raw) {
  if (!raw || typeof raw !== 'object') return { error: 'Invalid category payload.' };
  const name = cleanStr(raw.name, 120);
  if (!name) return { error: 'Category name is required.' };
  if (BANNED_KEYS.has(name)) return { error: 'Reserved category name.' };
  const blurb = cleanStr(raw.blurb, 400);
  return { category: { name, blurb } };
}

function createCategory(content, raw) {
  const parsed = sanitizeCategory(raw);
  if (parsed.error) return { status: 400, error: parsed.error };
  const cats = Array.isArray(content.categories) ? [...content.categories] : deriveCategories(content.works, content.groupBlurbs);
  if (cats.some((c) => c.name.toLowerCase() === parsed.category.name.toLowerCase())) {
    return { status: 409, error: 'A category with this name already exists.' };
  }
  cats.push(parsed.category);
  content.categories = cats;
  content.groupBlurbs = syncBlurbsFromCategories(cats);
  return { ok: true, category: parsed.category };
}

function updateCategory(content, oldName, raw) {
  const parsed = sanitizeCategory(raw);
  if (parsed.error) return { status: 400, error: parsed.error };
  const cats = Array.isArray(content.categories) ? [...content.categories] : deriveCategories(content.works, content.groupBlurbs);
  const idx = cats.findIndex((c) => c.name === oldName);
  if (idx < 0) return { status: 404, error: 'Category not found.' };
  const nextName = parsed.category.name;
  if (nextName.toLowerCase() !== oldName.toLowerCase() && cats.some((c, i) => i !== idx && c.name.toLowerCase() === nextName.toLowerCase())) {
    return { status: 409, error: 'Another category already uses this name.' };
  }
  cats[idx] = parsed.category;
  if (nextName !== oldName) {
    for (const w of content.works || []) {
      if (w.folderPath === oldName) {
        w.folderPath = nextName;
        w.updatedAt = new Date().toISOString();
      }
    }
    for (const act of content.journeyActs || []) {
      for (const it of act.items || []) {
        if (it.chapter === oldName) it.chapter = nextName;
      }
    }
  }
  content.categories = cats;
  content.groupBlurbs = syncBlurbsFromCategories(cats);
  return { ok: true, category: parsed.category };
}

function reorderCategories(content, names) {
  if (!Array.isArray(names)) return { status: 400, error: 'names array is required.' };
  const cats = Array.isArray(content.categories) ? [...content.categories] : deriveCategories(content.works, content.groupBlurbs);
  const byName = new Map(cats.map((c) => [c.name, c]));
  const next = [];
  const seen = new Set();
  for (const n of names) {
    if (byName.has(n) && !seen.has(n)) {
      next.push(byName.get(n));
      seen.add(n);
    }
  }
  for (const c of cats) {
    if (!seen.has(c.name)) next.push(c);
  }
  content.categories = next;
  content.groupBlurbs = syncBlurbsFromCategories(next);
  return { ok: true, categories: next };
}

function deleteCategory(content, name, moveTo) {
  const cats = Array.isArray(content.categories) ? [...content.categories] : deriveCategories(content.works, content.groupBlurbs);
  const idx = cats.findIndex((c) => c.name === name);
  if (idx < 0) return { status: 404, error: 'Category not found.' };
  const worksInCat = (content.works || []).filter((w) => w.folderPath === name);
  const target = cleanStr(moveTo, 120);
  if (worksInCat.length > 0) {
    if (target === '__delete_works__') {
      content.works = (content.works || []).filter((w) => w.folderPath !== name);
    } else if (target && target !== name) {
      for (const w of content.works || []) {
        if (w.folderPath === name) {
          w.folderPath = target;
          w.updatedAt = new Date().toISOString();
        }
      }
      if (!cats.some((c) => c.name === target)) {
        cats.push({ name: target, blurb: '' });
      }
    } else {
      return { status: 400, error: `Category still has ${worksInCat.length} work(s). Choose a destination category or delete works.` };
    }
  }
  for (const act of content.journeyActs || []) {
    for (const it of act.items || []) {
      if (it.chapter === name) it.chapter = target && target !== '__delete_works__' ? target : '';
    }
  }
  cats.splice(idx, 1);
  content.categories = cats;
  content.groupBlurbs = syncBlurbsFromCategories(cats);
  return { ok: true };
}

function detectImageMime(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return null;
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47 && buf[4] === 0x0d && buf[5] === 0x0a && buf[6] === 0x1a && buf[7] === 0x0a) {
    return 'image/png';
  }
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg';
  }
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') {
    return 'image/webp';
  }
  return null;
}

function saveCustomLogo(dataUrl) {
  const s = String(dataUrl || '').trim();
  const m = s.match(/^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!m) return { error: 'Logo must be a valid PNG, JPEG, or WebP image file.' };
  const buf = Buffer.from(m[2], 'base64');
  if (!buf.length || buf.length > MAX_LOGO_BYTES) {
    return { error: 'Logo image must be smaller than 2 MB.' };
  }
  const detected = detectImageMime(buf);
  if (!detected) return { error: 'Unrecognized image header. Only real PNG, JPEG, or WebP files are allowed.' };
  const binTarget = process.env.VERCEL ? TMP_LOGO_FILE : CUSTOM_LOGO_FILE;
  const metaTarget = process.env.VERCEL ? TMP_LOGO_META : CUSTOM_LOGO_META;
  fs.mkdirSync(path.dirname(binTarget), { recursive: true });
  const tmpBin = `${binTarget}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpBin, buf);
  fs.renameSync(tmpBin, binTarget);
  const meta = { mime: detected, size: buf.length, updatedAt: new Date().toISOString() };
  writeAtomic(metaTarget, meta);
  return { ok: true, meta };
}

function loadCustomLogo() {
  const pairs = process.env.VERCEL
    ? [[TMP_LOGO_FILE, TMP_LOGO_META], [CUSTOM_LOGO_FILE, CUSTOM_LOGO_META]]
    : [[CUSTOM_LOGO_FILE, CUSTOM_LOGO_META]];
  for (const [binPath, metaPath] of pairs) {
    try {
      const meta = readJson(metaPath);
      const buf = fs.readFileSync(binPath);
      const mime = meta?.mime || detectImageMime(buf);
      if (mime && buf.length) return { buf, type: mime, updatedAt: meta?.updatedAt || null, size: buf.length };
    } catch { /* try next */ }
  }
  return null;
}

function resetCustomLogo() {
  for (const f of [CUSTOM_LOGO_FILE, CUSTOM_LOGO_META, TMP_LOGO_FILE, TMP_LOGO_META]) {
    try { fs.unlinkSync(f); } catch { /* ignore */ }
  }
}

function loadContent(defaults) {
  const existing = (process.env.VERCEL && readJson(TMP_CMS_FILE)) || readJson(CMS_FILE);
  if (existing && typeof existing === 'object') {
    const works = Array.isArray(existing.works) ? existing.works : deepClone(defaults.works);
    const baseBlurbs = existing.groupBlurbs && typeof existing.groupBlurbs === 'object'
      ? existing.groupBlurbs
      : deepClone(defaults.groupBlurbs);
    const categories = Array.isArray(existing.categories)
      ? existing.categories
      : deriveCategories(works, baseBlurbs);
    const merged = {
      works,
      categories,
      picks: { ...deepClone(defaults.picks), ...(existing.picks || {}) },
      site: { ...deepClone(defaults.site), ...(existing.site || {}) },
      journeyActs: Array.isArray(existing.journeyActs) && existing.journeyActs.length ? existing.journeyActs : deepClone(defaults.journeyActs),
      about: { ...deepClone(defaults.about), ...(existing.about || {}) },
      groupBlurbs: syncBlurbsFromCategories(categories),
      updatedAt: existing.updatedAt || new Date().toISOString(),
    };
    return merged;
  }
  const legacyWorks = readJson(WORKS_FILE);
  const seeded = deepClone(defaults);
  if (legacyWorks && Array.isArray(legacyWorks.works) && legacyWorks.works.length) {
    seeded.works = legacyWorks.works;
  }
  seeded.categories = deriveCategories(seeded.works, seeded.groupBlurbs);
  seeded.updatedAt = new Date().toISOString();
  try {
    writeAtomic(CMS_FILE, seeded);
  } catch {
    // ignore read-only fs (e.g., serverless)
  }
  return seeded;
}

function saveContent(content) {
  const next = { ...content, updatedAt: new Date().toISOString() };
  try {
    writeAtomic(process.env.VERCEL ? TMP_CMS_FILE : CMS_FILE, next);
  } catch {
    writeAtomic(TMP_CMS_FILE, next);
  }
  if (!process.env.VERCEL) {
    try {
      writeAtomic(WORKS_FILE, { works: next.works || [] });
    } catch {
      // non-fatal mirror
    }
  }
  return next;
}

function loadWorks() {
  const cms = readJson(CMS_FILE);
  if (cms && Array.isArray(cms.works)) return { works: cms.works };
  return readJson(WORKS_FILE);
}

function saveWorks(worksObj) {
  const arr = Array.isArray(worksObj?.works) ? worksObj.works : [];
  writeAtomic(WORKS_FILE, { works: arr });
  const cms = readJson(CMS_FILE);
  if (cms && typeof cms === 'object') {
    cms.works = arr;
    cms.updatedAt = new Date().toISOString();
    writeAtomic(CMS_FILE, cms);
  }
}

module.exports = {
  WORKS_FILE,
  CMS_FILE,
  CUSTOM_LOGO_FILE,
  ASPECT_MAP,
  parseYoutubeId,
  parseDriveId,
  sanitizeHttpUrl,
  sanitizeWork,
  sanitizeSite,
  sanitizePicks,
  sanitizeJourneyActs,
  sanitizeAbout,
  sanitizeGroupBlurbs,
  deriveCategories,
  syncBlurbsFromCategories,
  ensureCategoryExists,
  createCategory,
  updateCategory,
  reorderCategories,
  deleteCategory,
  saveCustomLogo,
  loadCustomLogo,
  resetCustomLogo,
  loadContent,
  saveContent,
  loadWorks,
  saveWorks,
};
