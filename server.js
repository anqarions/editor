// Mansib Mazumder: Google Drive video grid. One file for the whole backend:
// router, Drive crawler, stream-link resolver (Drive's own 720p transcodes), proxy routes.
// Nothing is cached to disk except the crawl index in data/videos.json.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const http = require('http');
const { Readable } = require('stream');
const { renderPage, renderAboutPage, renderEmbedPlayer, escapeHtml, homeVideos, topFolder, cleanName, GROUP_BLURBS, META_DESC, QN_SECTIONS, PICKS, SHOWCASE_META, SITE_WORK_MAP, DEFAULT_CMS } = require('./ui');
const auth = require('./lib/auth');
const cms = require('./lib/cms');
// Everything the home page plays: curated works plus hero picks
function cmsData() {
  return cms.loadContent(DEFAULT_CMS);
}
const pageVideoIds = (d) => {
  const c = d?.cms || cmsData();
  const picks = c.picks || PICKS;
  return [...new Set([
    ...homeVideos({ ...d, cms: c }).map((v) => v.id),
    ...Object.keys(SHOWCASE_META || {}),
    picks.heroBg,
    ...(picks.reel || []),
    ...(picks.capsules || []),
    ...(picks.owFills || []),
  ].filter(Boolean))];
};
function findWorkById(id) {
  const c = cmsData();
  const hit = (c.works || []).find((w) => w.id === id);
  if (hit) return hit;
  if (SITE_WORK_MAP.has(id)) return SITE_WORK_MAP.get(id);
  if (SHOWCASE_META && SHOWCASE_META[id]) return { id, ...SHOWCASE_META[id] };
  const picks = c.picks || PICKS;
  const inPicks = picks.heroBg === id || (picks.reel || []).includes(id) || (picks.capsules || []).includes(id) || (picks.owFills || []).includes(id);
  if (inPicks) return { id, name: id };
  return null;
}

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const BROWSER_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

let crawlInProgress = false;
const BOOT_ID = `${Date.now().toString(36)}-${process.pid}`;

function isValidId(id) {
  return /^[a-zA-Z0-9_-]{8,128}$/.test(id);
}

// Zero-dependency router (replaces express: same app.get/post + res.status/set/type/send/json API)
function createApp() {
  const routes = [];
  const add = (method) => (pattern, handler) => {
    const keys = [];
    const re = new RegExp(
      '^' + pattern.replace(/:([A-Za-z]+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '/?$'
    );
    routes.push({ method, re, keys, handler });
  };
  const proto = {
    status(code) { this.statusCode = code; return this; },
    set(k, v) {
      if (typeof k === 'object') for (const [a, b] of Object.entries(k)) this.setHeader(a, b);
      else this.setHeader(k, v);
      return this;
    },
    type(t) { this.setHeader('Content-Type', t === 'html' ? 'text/html; charset=utf-8' : t); return this; },
    send(body) {
      const buf = Buffer.isBuffer(body) ? body : Buffer.from(String(body ?? ''));
      if (!this.getHeader('Content-Type')) this.setHeader('Content-Type', 'text/html; charset=utf-8');
      this.setHeader('Content-Length', buf.length);
      this.end(buf);
      return this;
    },
    json(obj) { this.setHeader('Content-Type', 'application/json; charset=utf-8'); return this.send(JSON.stringify(obj)); },
  };
  async function readJson(req) {
    const ct = req.headers['content-type'] || '';
    if (!/json/.test(ct) && !/x-www-form-urlencoded/.test(ct)) return {};
    let raw = '';
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 2e6) return {};
    }
    if (/json/.test(ct)) {
      try {
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? parsed : {};
      } catch {
        return {};
      }
    }
    const params = Object.create(null);
    for (const pair of raw.split('&')) {
      const eq = pair.indexOf('=');
      if (eq > 0) {
        try {
          const k = decodeURIComponent(pair.slice(0, eq).replace(/\+/g, ' '));
          const v = decodeURIComponent(pair.slice(eq + 1).replace(/\+/g, ' '));
          if (k !== '__proto__' && k !== 'constructor' && k !== 'prototype') params[k] = v;
        } catch {
          // ignore malformed encoding
        }
      }
    }
    return params;
  }
  async function handle(req, res) {
    Object.assign(res, proto);
    const method = req.method === 'HEAD' ? 'GET' : req.method;
    let pathname;
    try {
      const parsedUrl = new URL(req.url || '/', 'http://localhost');
      pathname = decodeURI(parsedUrl.pathname);
      if (pathname === '/api/index' || pathname === '/api/index.js') {
        const routed = parsedUrl.searchParams.get('__route')
          || req.headers['x-vercel-original-url']
          || req.headers['x-forwarded-uri']
          || req.headers['x-matched-path'];
        if (routed && !String(routed).startsWith('/api/index')) {
          pathname = decodeURI(String(routed).split('?')[0]);
        } else {
          pathname = '/';
        }
      }
      if (!pathname.startsWith('/')) pathname = '/' + pathname;
    } catch { return res.status(400).send('Bad request'); }
    for (const r of routes) {
      if (r.method !== method) continue;
      const m = pathname.match(r.re);
      if (!m) continue;
      try {
        req.params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
      } catch {
        return res.status(400).send('Bad request');
      }
      if (method === 'POST' || method === 'PUT' || method === 'PATCH' || method === 'DELETE') req.body = await readJson(req);
      try {
              if (method === 'GET' && (pathname === '/logo.png' || pathname === '/mansib.webp' || pathname === '/og-preview.jpg' || pathname === '/favicon.ico' || pathname === '/apple-touch-icon.png' || pathname.startsWith('/thumb/'))) {
        res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
      }
      await r.handler(req, res);
      } catch (err) {
        console.error('[server] route error:', err);
        if (!res.headersSent) res.status(500).send('Server error');
        else res.end();
      }
      return;
    }
    res.status(404).send('Not found');
  }
  return {
    handle,
    get: add('GET'),
    post: add('POST'),
    put: add('PUT'),
    delete: add('DELETE'),
    listen: (port, host, cb) => http.createServer(handle).listen(port, host, cb),
  };
}

const app = createApp();

// ---------------- Admin auth & CMS ----------------
function isHttps(req) {
  return String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https' || Boolean(req.socket?.encrypted);
}

function sameOriginOk(req) {
  const host = String(req.headers.host || '').toLowerCase();
  if (!host) return true;
  const origin = req.headers.origin;
  const referer = req.headers.referer;
  if (origin) {
    try { return new URL(origin).host.toLowerCase() === host; } catch { return false; }
  }
  if (referer) {
    try { return new URL(referer).host.toLowerCase() === host; } catch { return false; }
  }
  return true;
}

function setAdminSecurityHeaders(res, nonce) {
  res.set({
    'Cache-Control': 'no-store, no-cache, must-revalidate, private',
    Pragma: 'no-cache',
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'same-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Content-Security-Policy': nonce
      ? `default-src 'self'; script-src 'self' 'nonce-${nonce}'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://i.ytimg.com https://lh3.googleusercontent.com https://drive.google.com; frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'`
      : "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
  });
}

function adminSession(req) {
  const cookies = auth.parseCookies(req.headers.cookie);
  return auth.verifySessionCookie(cookies.session);
}

function adminOnly(handler, { csrf = false } = {}) {
  return async (req, res) => {
    setAdminSecurityHeaders(res);
    const session = adminSession(req);
    if (!session) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    if (csrf) {
      if (!sameOriginOk(req)) {
        res.status(403).json({ error: 'Cross-origin request blocked' });
        return;
      }
      const token = String(req.headers['x-csrf-token'] || req.body?._csrf || '');
      if (!auth.verifyCsrf(session, token)) {
        res.status(403).json({ error: 'Invalid or missing CSRF token. Refresh the dashboard.' });
        return;
      }
    }
    req.admin = session;
    await handler(req, res);
  };
}

function cookieAttrs(req, maxAgeSec) {
  const sec = isHttps(req) ? '; Secure' : '';
  return `Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSec}${sec}`;
}

function setSessionCookie(req, res, sessionToken) {
  res.setHeader('Set-Cookie', `session=${sessionToken}; ${cookieAttrs(req, Math.floor(auth.SESSION_TTL / 1000))}`);
}

function clearSessionCookie(req, res) {
  res.setHeader('Set-Cookie', `session=; ${cookieAttrs(req, 0)}`);
}

function redirectTo(res, location) {
  res.status(302);
  res.setHeader('Location', location);
  res.end();
}

app.get('/login', (req, res) => redirectTo(res, '/admin/login'));

// Admin dashboard shell
app.get('/admin', (req, res) => {
  const session = adminSession(req);
  if (!session) {
    setAdminSecurityHeaders(res);
    return redirectTo(res, '/admin/login');
  }
  const nonce = crypto.randomBytes(16).toString('base64');
  setAdminSecurityHeaders(res, nonce);
  res.type('html').send(adminDashboardHtml(nonce));
});

// Login page
app.get('/admin/login', (req, res) => {
  setAdminSecurityHeaders(res);
  if (adminSession(req)) {
    return redirectTo(res, '/admin');
  }
  const loginNonce = auth.createLoginNonce();
  const sec = isHttps(req) ? '; Secure' : '';
  res.setHeader('Set-Cookie', `csrf_login=${loginNonce}; Path=/; HttpOnly; SameSite=Lax; Max-Age=1800${sec}`);
  const cfgNote = !auth.hasAdminConfigured()
    ? 'Admin credentials are not set on this Vercel deployment yet. Add ADMIN_USER, ADMIN_PASS, and ADMIN_SECRET in Vercel Project Settings -> Environment Variables and redeploy.'
    : null;
  res.type('html').send(loginHtml(cfgNote, loginNonce));
});

// Login handler
app.post('/admin/login', async (req, res) => {
  setAdminSecurityHeaders(res);
  const ip = auth.clientIp(req);
  const rate = auth.checkLoginRate(ip);
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSec));
    const nextNonce = auth.createLoginNonce();
    const sec = isHttps(req) ? '; Secure' : '';
    res.setHeader('Set-Cookie', `csrf_login=${nextNonce}; Path=/; HttpOnly; SameSite=Lax; Max-Age=1800${sec}`);
    res.status(429).type('html').send(loginHtml(`Too many failed attempts. Try again in ${Math.ceil(rate.retryAfterSec / 60)} minute(s).`, nextNonce));
    return;
  }
  if (!sameOriginOk(req)) {
    res.status(403).type('html').send(loginHtml('Cross-origin login blocked.', auth.createLoginNonce()));
    return;
  }
  const cookies = auth.parseCookies(req.headers.cookie);
  const { username, password, _csrf } = req.body || {};
  if (!auth.verifyLoginNonce(cookies.csrf_login, _csrf)) {
    const nextNonce = auth.createLoginNonce();
    const sec = isHttps(req) ? '; Secure' : '';
    res.setHeader('Set-Cookie', `csrf_login=${nextNonce}; Path=/; HttpOnly; SameSite=Lax; Max-Age=1800${sec}`);
    res.status(403).type('html').send(loginHtml('Login form expired. Please try again.', nextNonce));
    return;
  }
  if (!auth.hasAdminConfigured()) {
    const nextNonce = auth.createLoginNonce();
    const sec = isHttps(req) ? '; Secure' : '';
    res.setHeader('Set-Cookie', `csrf_login=${nextNonce}; Path=/; HttpOnly; SameSite=Lax; Max-Age=1800${sec}`);
    res.status(503).type('html').send(loginHtml('Set ADMIN_USER, ADMIN_PASS, and ADMIN_SECRET in Vercel Environment Variables first.', nextNonce));
    return;
  }
  if (!username || !password || !auth.verifyAdmin(username, password)) {
    auth.recordLoginFailure(ip);
    const nextNonce = auth.createLoginNonce();
    const sec = isHttps(req) ? '; Secure' : '';
    res.setHeader('Set-Cookie', `csrf_login=${nextNonce}; Path=/; HttpOnly; SameSite=Lax; Max-Age=1800${sec}`);
    res.status(401).type('html').send(loginHtml('Invalid username or password', nextNonce));
    return;
  }
  auth.clearLoginFailures(ip);
  const admin = auth.loadAdmin();
  const sessionToken = auth.createSession(admin.username);
  const sec = isHttps(req) ? '; Secure' : '';
  res.setHeader('Set-Cookie', [
    `session=${sessionToken}; ${cookieAttrs(req, Math.floor(auth.SESSION_TTL / 1000))}`,
    `csrf_login=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${sec}`,
  ]);
  return redirectTo(res, '/admin');
});

// Logout
app.post('/admin/logout', (req, res) => {
  setAdminSecurityHeaders(res);
  const session = adminSession(req);
  if (session) {
    const token = String(req.headers['x-csrf-token'] || req.body?._csrf || '');
    if (!sameOriginOk(req) || !auth.verifyCsrf(session, token)) {
      res.status(403).send('Invalid CSRF token');
      return;
    }
    const cookies = auth.parseCookies(req.headers.cookie);
    auth.destroySession(cookies.session);
  }
  clearSessionCookie(req, res);
  return redirectTo(res, '/admin/login');
});

// CMS API: public read of curated works
app.get('/api/cms/works', (req, res) => {
  const c = cmsData();
  res.set('Cache-Control', 'no-store').json({ works: c.works || [] });
});

// CMS API: full dashboard bootstrap
app.get('/api/admin/bootstrap', adminOnly(async (req, res) => {
  const admin = auth.loadAdmin();
  const content = cmsData();
  const drive = loadCachedVideos();
  const driveLibrary = Array.isArray(drive?.videos)
    ? drive.videos.map((v) => ({
        id: v.id,
        name: cleanName(v.name),
        folderPath: v.folderPath || 'Other',
        aspect: v.wide ? '16 / 9' : v.sq ? '1 / 1' : '9 / 16',
        wide: Boolean(v.wide),
        sq: Boolean(v.sq),
      }))
    : [];
  const logo = cms.loadCustomLogo();
  res.json({
    user: req.admin.username,
    csrfToken: auth.csrfTokenFor(req.admin),
    mustChangePassword: auth.isUsingDefaultPassword(admin),
    tokenVersion: req.admin.ver,
    logoCustom: Boolean(logo),
    content,
    streamStatus: streamStatus(),
    driveStats: {
      totalVideos: drive?.totalVideos || 0,
      totalFolders: drive?.totalFolders || 0,
      crawledAt: drive?.crawledAt || null,
      rootFolderUrl: drive?.rootFolderUrl || DEFAULT_FOLDER_URL,
      crawlInProgress,
    },
    driveLibrary,
  });
}));

// CMS API: admin list works
app.get('/api/admin/works', adminOnly(async (req, res) => {
  const content = cmsData();
  res.json({ works: content.works || [] });
}));

// CMS API: create work
app.post('/api/admin/works', adminOnly(async (req, res) => {
  const content = cmsData();
  const parsed = cms.sanitizeWork(req.body);
  if (parsed.error) return res.status(400).json({ error: parsed.error });
  const item = parsed.work;
  if (content.works.some((w) => w.id === item.id)) {
    return res.status(409).json({ error: 'A work with this Drive ID already exists.' });
  }
  const now = new Date().toISOString();
  item.createdAt = now;
  item.updatedAt = now;
  if (req.body?.insertAtTop) content.works.unshift(item);
  else content.works.push(item);
  cms.ensureCategoryExists(content, item.folderPath);
  cms.saveContent(content);
  warmAll([item.id]);
  res.json({ ok: true, work: item, works: content.works, categories: content.categories, groupBlurbs: content.groupBlurbs });
}, { csrf: true }));

// CMS API: reorder works (must be before :id route)
app.put('/api/admin/works/reorder', adminOnly(async (req, res) => {
  const content = cmsData();
  const ids = req.body?.ids;
  if (!Array.isArray(ids)) return res.status(400).json({ error: 'ids array required.' });
  const byId = new Map(content.works.map((w) => [w.id, w]));
  const next = [];
  const seen = new Set();
  for (const id of ids) {
    if (byId.has(id) && !seen.has(id)) {
      next.push(byId.get(id));
      seen.add(id);
    }
  }
  for (const w of content.works) {
    if (!seen.has(w.id)) next.push(w);
  }
  content.works = next;
  cms.saveContent(content);
  res.json({ ok: true, works: content.works });
}, { csrf: true }));

// CMS API: update work
app.put('/api/admin/works/:id', adminOnly(async (req, res) => {
  const content = cmsData();
  const idx = content.works.findIndex((w) => w.id === req.params.id);
  if (idx < 0) return res.status(404).json({ error: 'Work not found.' });
  const parsed = cms.sanitizeWork({ ...content.works[idx], ...req.body, id: req.params.id });
  if (parsed.error) return res.status(400).json({ error: parsed.error });
  content.works[idx] = {
    ...parsed.work,
    createdAt: content.works[idx].createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  cms.ensureCategoryExists(content, parsed.work.folderPath);
  cms.saveContent(content);
  res.json({ ok: true, work: content.works[idx], works: content.works, categories: content.categories, groupBlurbs: content.groupBlurbs });
}, { csrf: true }));

// CMS API: delete work
app.delete('/api/admin/works/:id', adminOnly(async (req, res) => {
  const content = cmsData();
  const idx = content.works.findIndex((w) => w.id === req.params.id);
  if (idx < 0) return res.status(404).json({ error: 'Work not found.' });
  const removed = content.works.splice(idx, 1)[0];
  cms.saveContent(content);
  res.json({ ok: true, work: removed, works: content.works });
}, { csrf: true }));

// CMS API: categories CRUD + reorder
app.get('/api/admin/categories', adminOnly(async (req, res) => {
  const content = cmsData();
  res.json({ categories: content.categories || [] });
}));

app.post('/api/admin/categories', adminOnly(async (req, res) => {
  const content = cmsData();
  const result = cms.createCategory(content, req.body);
  if (result.error) return res.status(result.status || 400).json({ error: result.error });
  cms.saveContent(content);
  res.json({ ok: true, category: result.category, categories: content.categories, groupBlurbs: content.groupBlurbs });
}, { csrf: true }));

app.put('/api/admin/categories/reorder', adminOnly(async (req, res) => {
  const content = cmsData();
  const result = cms.reorderCategories(content, req.body?.names);
  if (result.error) return res.status(result.status || 400).json({ error: result.error });
  cms.saveContent(content);
  res.json({ ok: true, categories: content.categories, groupBlurbs: content.groupBlurbs });
}, { csrf: true }));

app.put('/api/admin/categories/:name', adminOnly(async (req, res) => {
  const content = cmsData();
  const result = cms.updateCategory(content, req.params.name, req.body);
  if (result.error) return res.status(result.status || 400).json({ error: result.error });
  cms.saveContent(content);
  res.json({
    ok: true,
    category: result.category,
    categories: content.categories,
    works: content.works,
    groupBlurbs: content.groupBlurbs,
    journeyActs: content.journeyActs,
  });
}, { csrf: true }));

app.delete('/api/admin/categories/:name', adminOnly(async (req, res) => {
  const content = cmsData();
  const moveTo = req.body?.moveTo ?? new URL(req.url, 'http://x').searchParams.get('moveTo') ?? '';
  const result = cms.deleteCategory(content, req.params.name, moveTo);
  if (result.error) return res.status(result.status || 400).json({ error: result.error });
  cms.saveContent(content);
  res.json({
    ok: true,
    categories: content.categories,
    works: content.works,
    groupBlurbs: content.groupBlurbs,
    journeyActs: content.journeyActs,
  });
}, { csrf: true }));

// CMS API: upload / reset site logo
app.post('/api/admin/logo', adminOnly(async (req, res) => {
  const saved = cms.saveCustomLogo(req.body?.dataUrl);
  if (saved.error) return res.status(400).json({ error: saved.error });
  const content = cmsData();
  const logoVersion = String(Date.now());
  content.site = { ...(content.site || {}), logoVersion };
  cms.saveContent(content);
  res.json({ ok: true, logoVersion, logoCustom: true, meta: saved.meta });
}, { csrf: true }));

app.post('/api/admin/logo/reset', adminOnly(async (req, res) => {
  cms.resetCustomLogo();
  const content = cmsData();
  const logoVersion = String(Date.now());
  content.site = { ...(content.site || {}), logoVersion };
  cms.saveContent(content);
  res.json({ ok: true, logoVersion, logoCustom: false });
}, { csrf: true }));

// CMS API: update site & hero settings
app.put('/api/admin/site', adminOnly(async (req, res) => {
  const content = cmsData();
  const parsed = cms.sanitizeSite(req.body, DEFAULT_CMS.site);
  if (parsed.error) return res.status(400).json({ error: parsed.error });
  content.site = parsed.site;
  cms.saveContent(content);
  res.json({ ok: true, site: content.site });
}, { csrf: true }));

// CMS API: update hero picks, capsules & OW fills
app.put('/api/admin/picks', adminOnly(async (req, res) => {
  const content = cmsData();
  const parsed = cms.sanitizePicks(req.body, DEFAULT_CMS.picks);
  if (parsed.error) return res.status(400).json({ error: parsed.error });
  content.picks = parsed.picks;
  cms.saveContent(content);
  warmAll([parsed.picks.heroBg, ...parsed.picks.reel, ...parsed.picks.capsules, ...parsed.picks.owFills]);
  res.json({ ok: true, picks: content.picks });
}, { csrf: true }));

// CMS API: update folder blurbs (also syncs categories)
app.put('/api/admin/blurbs', adminOnly(async (req, res) => {
  const content = cmsData();
  const parsed = cms.sanitizeGroupBlurbs(req.body);
  if (parsed.error) return res.status(400).json({ error: parsed.error });
  content.groupBlurbs = parsed.groupBlurbs;
  const cats = Array.isArray(content.categories) ? [...content.categories] : cms.deriveCategories(content.works, parsed.groupBlurbs);
  for (const c of cats) c.blurb = parsed.groupBlurbs[c.name] || '';
  for (const [k, v] of Object.entries(parsed.groupBlurbs)) {
    if (!cats.some((c) => c.name === k)) cats.push({ name: k, blurb: v });
  }
  content.categories = cats;
  cms.saveContent(content);
  res.json({ ok: true, groupBlurbs: content.groupBlurbs, categories: content.categories });
}, { csrf: true }));

// CMS API: update collaborations journey acts
app.put('/api/admin/journey', adminOnly(async (req, res) => {
  const content = cmsData();
  const parsed = cms.sanitizeJourneyActs(req.body?.journeyActs ?? req.body);
  if (parsed.error) return res.status(400).json({ error: parsed.error });
  content.journeyActs = parsed.journeyActs;
  cms.saveContent(content);
  res.json({ ok: true, journeyActs: content.journeyActs });
}, { csrf: true }));

// CMS API: update About page manifesto & chapters
app.put('/api/admin/about', adminOnly(async (req, res) => {
  const content = cmsData();
  const parsed = cms.sanitizeAbout(req.body, DEFAULT_CMS.about);
  if (parsed.error) return res.status(400).json({ error: parsed.error });
  content.about = parsed.about;
  cms.saveContent(content);
  res.json({ ok: true, about: content.about });
}, { csrf: true }));

// CMS API: restore a section or all content to defaults
app.post('/api/admin/reset', adminOnly(async (req, res) => {
  const section = String(req.body?.section || '');
  const content = cmsData();
  const defs = JSON.parse(JSON.stringify(DEFAULT_CMS));
  if (section === 'all') {
    defs.categories = cms.deriveCategories(defs.works, defs.groupBlurbs);
    const saved = cms.saveContent(defs);
    return res.json({ ok: true, content: saved });
  }
  if (['works', 'picks', 'site', 'journeyActs', 'about', 'groupBlurbs', 'categories'].includes(section)) {
    if (section === 'categories' || section === 'groupBlurbs') {
      content.groupBlurbs = defs.groupBlurbs;
      content.categories = cms.deriveCategories(content.works, defs.groupBlurbs);
    } else {
      content[section] = defs[section];
    }
    const saved = cms.saveContent(content);
    return res.json({ ok: true, content: saved });
  }
  res.status(400).json({ error: 'Unknown section to reset.' });
}, { csrf: true }));

// Security API: update admin credentials (invalidates previous sessions, refreshes current cookie)
app.post('/api/admin/security/credentials', adminOnly(async (req, res) => {
  const result = auth.updateCredentials({
    currentPassword: req.body?.currentPassword,
    newUsername: req.body?.newUsername,
    newPassword: req.body?.newPassword,
  });
  if (!result.ok) return res.status(result.status || 400).json({ error: result.error });
  const freshToken = auth.createSession(result.username);
  const freshSession = auth.verifySessionCookie(freshToken);
  setSessionCookie(req, res, freshToken);
  res.json({
    ok: true,
    user: result.username,
    csrfToken: auth.csrfTokenFor(freshSession),
    mustChangePassword: false,
  });
}, { csrf: true }));

// Security API: revoke all sessions
app.post('/api/admin/security/logout-all', adminOnly(async (req, res) => {
  auth.revokeAllSessions();
  clearSessionCookie(req, res);
  res.json({ ok: true });
}, { csrf: true }));

// Admin HTML helpers
function loginHtml(error, loginNonce = '') {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Admin Login</title>
<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0b0a09; color: #f2efe9; display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 20px; }
.card { background: #12100e; padding: 34px 36px; border-radius: 16px; border: 1px solid rgba(255,255,255,.12); width: 100%; max-width: 400px; box-shadow: 0 24px 60px rgba(0,0,0,.6); }
.brand { display: flex; align-items: center; gap: 10px; margin-bottom: 18px; }
.brand img { width: 30px; height: 30px; border-radius: 6px; background: #ffffff; padding: 3px; object-fit: contain; }
.brand span { font-size: 12px; letter-spacing: .08em; text-transform: uppercase; color: #a8a49c; font-weight: 600; }
h2 { color: #d4f665; margin-bottom: 18px; font-size: 24px; letter-spacing: -.02em; }
label { display: block; margin-bottom: 6px; font-size: 12.5px; color: #a8a49c; }
input { width: 100%; padding: 10px 12px; border-radius: 8px; border: 1px solid rgba(255,255,255,.18); background: #0b0a09; color: #f2efe9; font-size: 14px; margin-bottom: 16px; }
input:focus { outline: 2px solid #d4f665; border-color: transparent; }
.btn { width: 100%; background: #d4f665; color: #0b0a09; border: none; padding: 11px; border-radius: 8px; font-weight: 700; cursor: pointer; font-size: 14px; }
.btn:hover { background: #e9ff9d; }
.alert { background: rgba(229,72,77,.15); border: 1px solid rgba(229,72,77,.4); color: #ffb3b3; padding: 10px 12px; border-radius: 8px; margin-bottom: 16px; font-size: 13px; }
.back { display: block; margin-top: 16px; font-size: 12px; color: #8a8a8a; text-align: center; text-decoration: none; }
.back:hover { color: #d4f665; }
</style></head><body>
<div class="card">
  <div class="brand"><img src="/logo.png" alt="" /><span>Portfolio CMS</span></div>
  <h2>Sign in</h2>
  ${error ? `<div class="alert">${escapeHtml(error)}</div>` : ''}
  <form method="POST" action="/admin/login">
    <input type="hidden" name="_csrf" value="${escapeHtml(loginNonce)}" />
    <label for="u">Username</label><input id="u" type="text" name="username" required autocomplete="username" />
    <label for="p">Password</label><input id="p" type="password" name="password" required autocomplete="current-password" />
    <button type="submit" class="btn">Sign in</button>
  </form>
  <a class="back" href="/">&larr; Return to portfolio</a>
</div></body></html>`;
}

function adminDashboardHtml(nonce) {
  try {
    const html = fs.readFileSync(path.join(__dirname, 'admin.html'), 'utf8');
    return html.replace(/<script>/g, `<script nonce="${escapeHtml(nonce)}">`);
  } catch {
    return '<html><body>admin.html missing</body></html>';
  }
}

// ---------------- Drive crawler ----------------
const DEFAULT_FOLDER_URL =
  'https://drive.google.com/drive/folders/1-puHlgNDE5y8EGddDRqwuSIQ8K9c192R';
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(__dirname, 'data', 'videos.json');

const USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

const VIDEO_EXTENSIONS = new Set([
  '.mp4',
  '.mov',
  '.webm',
  '.mkv',
  '.avi',
  '.m4v',
  '.wmv',
  '.flv',
  '.3gp',
  '.mpeg',
  '.mpg',
  '.mts',
  '.m2ts',
  '.ogv',
]);

function extractFolderId(urlOrId) {
  const match = String(urlOrId).match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (match) return match[1];
  const idParam = String(urlOrId).match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idParam) return idParam[1];
  return String(urlOrId).trim();
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)));
}

function decodeDriveIvdString(raw) {
  return raw.replace(/\\(x[0-9a-fA-F]{2}|u[0-9a-fA-F]{4}|.)/g, (_, esc) => {
    if (esc.startsWith('x')) {
      return String.fromCharCode(parseInt(esc.slice(1), 16));
    }
    if (esc.startsWith('u')) {
      return String.fromCharCode(parseInt(esc.slice(1), 16));
    }
    switch (esc) {
      case 'n':
        return '\n';
      case 'r':
        return '\r';
      case 't':
        return '\t';
      case '/':
        return '/';
      case "'":
        return "'";
      case '"':
        return '"';
      case '\\':
        return '\\';
      default:
        return '\\' + esc;
    }
  });
}

function isVideoEntry(entry) {
  if (entry.mimeType && entry.mimeType.toLowerCase().startsWith('video/')) {
    return true;
  }
  const ext = path.extname(entry.name || '').toLowerCase();
  if (VIDEO_EXTENSIONS.has(ext)) {
    return true;
  }
  if (entry.iconHint && entry.iconHint.toLowerCase().includes('video')) {
    return true;
  }
  return false;
}

async function fetchText(url) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': USER_AGENT,
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
    },
    redirect: 'follow',
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${url}`);
  }
  return res.text();
}

function parseDriveIvd(html) {
  const match = html.match(/window\[['"]_DRIVE_ivd['"]\]\s*=\s*'([\s\S]*?)';/);
  if (!match) return { items: [], hasMore: false };

  const decoded = decodeDriveIvdString(match[1]);
  const data = JSON.parse(decoded);
  const rawItems = Array.isArray(data[0]) ? data[0] : [];
  const nextPageToken = data[1] || null;

  const items = [];
  for (const row of rawItems) {
    if (!Array.isArray(row) || !row[0]) continue;
    const id = String(row[0]);
    const name = typeof row[2] === 'string' ? row[2] : id;
    const mimeType = typeof row[3] === 'string' ? row[3] : '';
    const isFolder = mimeType === 'application/vnd.google-apps.folder';
    items.push({
      id,
      name,
      mimeType,
      isFolder,
      source: 'drive_ivd',
    });
  }

  return { items, hasMore: Boolean(nextPageToken) };
}

function parseEmbeddedFolderView(html) {
  const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
  const title = titleMatch ? decodeHtmlEntities(titleMatch[1].trim()) : '';

  const items = [];
  const entryRegex =
    /<div class="flip-entry" id="entry-([^"]+)"[\s\S]*?<a href="([^"]+)"[\s\S]*?<div class="flip-entry-title">([\s\S]*?)<\/div>/g;

  let m;
  while ((m = entryRegex.exec(html)) !== null) {
    const id = m[1];
    const href = decodeHtmlEntities(m[2]);
    const name = decodeHtmlEntities(m[3].trim());
    const block = m[0];
    const isFolder =
      href.includes('/drive/folders/') ||
      block.includes('aria-label="Folder"') ||
      block.includes('drive-sprite-folder');

    let iconHint = '';
    const iconMatch = block.match(/aria-label="([^"]+)"/);
    if (iconMatch) iconHint = iconMatch[1];
    if (block.includes('icon_11_video') || block.includes('video')) {
      iconHint = `${iconHint} video`.trim();
    }

    items.push({
      id,
      name,
      mimeType: isFolder ? 'application/vnd.google-apps.folder' : '',
      isFolder,
      iconHint,
      href,
      source: 'embedded_view',
    });
  }

  return { title, items };
}

async function fetchFolderContents(folderId) {
  const folderUrl = `https://drive.google.com/drive/folders/${folderId}`;
  const embedUrl = `https://drive.google.com/embeddedfolderview?id=${folderId}`;

  const [folderHtmlResult, embedHtmlResult] = await Promise.allSettled([
    fetchText(folderUrl),
    fetchText(embedUrl),
  ]);

  const byId = new Map();
  let folderTitle = '';

  if (embedHtmlResult.status === 'fulfilled') {
    const parsedEmbed = parseEmbeddedFolderView(embedHtmlResult.value);
    folderTitle = parsedEmbed.title;
    for (const item of parsedEmbed.items) {
      byId.set(item.id, item);
    }
  }

  if (folderHtmlResult.status === 'fulfilled') {
    try {
      const parsedIvd = parseDriveIvd(folderHtmlResult.value);
      for (const item of parsedIvd.items) {
        const existing = byId.get(item.id);
        byId.set(item.id, {
          ...existing,
          ...item,
          iconHint: existing?.iconHint || '',
        });
      }
    } catch (err) {
      console.warn(
        `[crawler] Could not parse _DRIVE_ivd for folder ${folderId}: ${err.message}`
      );
    }
  }

  if (
    folderHtmlResult.status === 'rejected' &&
    embedHtmlResult.status === 'rejected'
  ) {
    throw new Error(
      `Failed to fetch folder ${folderId}: ${folderHtmlResult.reason?.message || embedHtmlResult.reason?.message}`
    );
  }

  return {
    title: folderTitle,
    items: Array.from(byId.values()),
  };
}

async function crawlGoogleDrive(folderUrlOrId = DEFAULT_FOLDER_URL) {
  const rootFolderId = extractFolderId(folderUrlOrId);
  const visitedFolders = new Set();
  const seenVideoIds = new Set();
  const videos = [];
  const skippedFiles = [];
  const folders = [];

  let rootFolderTitle = 'Google Drive Videos';

  async function walkFolder(folderId, currentPath) {
    if (visitedFolders.has(folderId)) return;
    visitedFolders.add(folderId);

    console.log(
      `[crawler] Scanning folder: ${currentPath || '(root)'} [${folderId}]`
    );

    const { title, items } = await fetchFolderContents(folderId);
    if (!currentPath && title) {
      rootFolderTitle = title;
    }

    const subFolders = [];
    let folderVideoCount = 0;

    for (const item of items) {
      if (item.isFolder) {
        subFolders.push(item);
      } else if (isVideoEntry(item)) {
        if (!seenVideoIds.has(item.id)) {
          seenVideoIds.add(item.id);
          folderVideoCount += 1;
          videos.push({
            id: item.id,
            name: item.name,
            folderPath: currentPath || rootFolderTitle,
            folderId,
            mimeType: item.mimeType || 'video/mp4',
            embedUrl: `https://drive.google.com/file/d/${item.id}/preview`,
            viewUrl: `https://drive.google.com/file/d/${item.id}/view`,
          });
        }
      } else {
        skippedFiles.push({
          id: item.id,
          name: item.name,
          folderPath: currentPath || rootFolderTitle,
          mimeType: item.mimeType || 'unknown',
        });
      }
    }

    folders.push({
      id: folderId,
      path: currentPath || rootFolderTitle,
      videoCount: folderVideoCount,
      subFolderCount: subFolders.length,
    });

    // Crawl subfolders in batches of 3 to stay fast and polite
    const batchSize = 3;
    for (let i = 0; i < subFolders.length; i += batchSize) {
      const batch = subFolders.slice(i, i + batchSize);
      await Promise.all(
        batch.map((sub) => {
          const nextPath = currentPath
            ? `${currentPath} / ${sub.name}`
            : sub.name;
          return walkFolder(sub.id, nextPath);
        })
      );
    }
  }

  await walkFolder(rootFolderId, '');

  const result = {
    rootFolderId,
    rootFolderUrl: `https://drive.google.com/drive/folders/${rootFolderId}`,
    rootFolderTitle,
    crawledAt: new Date().toISOString(),
    totalFolders: folders.length,
    totalVideos: videos.length,
    skippedCount: skippedFiles.length,
    folders,
    videos,
    skippedFiles,
  };

  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(result, null, 2), 'utf8');

  console.log(
    `[crawler] Done! Found ${videos.length} videos across ${folders.length} folders (skipped ${skippedFiles.length} non-video files).`
  );
  console.log(`[crawler] Saved results to ${DATA_FILE}`);

  return result;
}

function loadCachedVideos() {
  if (!fs.existsSync(DATA_FILE)) return null;
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return null;
  }
}


// Stream links (RAM + /tmp on Vercel): 1080p first for crisp desktop quality
const PLAYBACK_API = 'https://content-workspacevideo-pa.googleapis.com/v1/drive/media/';
const PLAYBACK_KEY = 'AIzaSyDVQw45DwoYh632gvsP5vPDqEKvb-Ywnb8';
const VIDEO_PREF = ['137', '37', '136', '22', '134', '18']; // 1080p adaptive, 1080p progressive, 720p, 360p
const AUDIO_PREF = ['140'];
const MAX_PROXY_CHUNK = 2 * 1024 * 1024; // 2 MB per chunk -> safely under Vercel's 4.5 MB serverless cap
const WARM_CONCURRENCY = 1;
const WARM_GAP_MS = 700; // Google rate-limits lookups (HTTP 429) if we go faster
let pausedUntil = 0;   // global back-off after a 429
let pumpTimer = 0;

const resolved = new Map(); // id -> { video, audio, expiresAt } | { none: true, expiresAt }
const inflight = new Map(); // id -> Promise
// On Vercel the bundle is read-only; /tmp survives for the life of a warm instance
const LINKS_FILE = process.env.VERCEL ? '/tmp/streams-v2.json' : path.join(__dirname, 'data', 'streams.json');
try {
  const saved = JSON.parse(fs.readFileSync(LINKS_FILE, 'utf8'));
  const entries = saved && saved.v === 2 && saved.entries ? saved.entries : {};
  const soon = Date.now() + 10 * 60 * 1000;
  for (const [id, e] of Object.entries(entries)) if (e && e.video && e.expiresAt > soon) resolved.set(id, e);
} catch {
  // first run or legacy format
}
let saveTimer = 0;
function writeLinksNow() {
  const entries = {};
  for (const [id, e] of resolved) if (e.video && e.expiresAt > Date.now()) entries[id] = e;
  try { fs.mkdirSync(path.dirname(LINKS_FILE), { recursive: true }); fs.writeFileSync(LINKS_FILE, JSON.stringify({ v: 2, entries })); } catch {}
}
function saveLinks() {
  if (process.env.VERCEL) { writeLinksNow(); return; }
  clearTimeout(saveTimer);
  saveTimer = setTimeout(writeLinksNow, 600);
}
const failures = new Map(); // id -> consecutive failed lookups
const queue = [];
let active = 0;

async function lookup(id) {
  const r = await fetch(`${PLAYBACK_API}${encodeURIComponent(id)}/playback?key=${PLAYBACK_KEY}`, {
    headers: { Referer: 'https://drive.google.com/', 'User-Agent': BROWSER_UA },
  });
  if (!r.ok) throw new Error(`HTTP Error ${r.status}`);
  const info = await r.json();
  const cookie = (r.headers.getSetCookie ? r.headers.getSetCookie() : []).map((c) => c.split(';')[0]).join('; ');
  const fsd = info?.mediaStreamingData?.formatStreamingData || {};
  const formats = [...(fsd.adaptiveTranscodes || []), ...(fsd.progressiveTranscodes || [])].filter((f) => f && f.url);
  const headers = { 'User-Agent': BROWSER_UA, Referer: 'https://drive.google.com/' };
  if (cookie) headers.Cookie = cookie;
  return { formats, headers };
}

// At most two lookups in flight; on 429/503 retry with backoff instead of failing straight away
let slotsBusy = 0;
const slotWaiters = [];
async function withSlot(fn) {
  while (slotsBusy >= 2) await new Promise((r) => slotWaiters.push(r));
  slotsBusy += 1;
  try { return await fn(); } finally { slotsBusy -= 1; const next = slotWaiters.shift(); if (next) next(); }
}
async function lookupWithRetry(id) {
  let last;
  const waits = process.env.VERCEL ? [0, 350, 900] : [0, 500, 1400, 3000];
  for (const wait of waits) {
    if (wait) await new Promise((r) => setTimeout(r, wait));
    try { return await withSlot(() => lookup(id)); } catch (e) {
      last = e;
      if (!/HTTP Error (429|503)/.test(e.message)) break;
    }
  }
  throw last;
}

function pick({ formats, headers }, prefs) {
  for (const itag of prefs) {
    const f = formats.find((x) => String(x.itag) === itag);
    if (f) return { url: f.url, headers, formatId: itag };
  }
  return null;
}

async function resolveNow(id, force = false) {
  const now = Date.now();
  if (!force) {
    const hit = resolved.get(id);
    if (hit && hit.expiresAt > now) return hit;
  } else {
    resolved.delete(id);
  }
  if (inflight.has(id)) return inflight.get(id);
  const job = (async () => {
    try {
      const info = await lookupWithRetry(id);
      const video = pick(info, VIDEO_PREF);
      const audio = pick(info, AUDIO_PREF);
      let expiresAt = now + 2 * 3600 * 1000;
      const exp = video && Number(new URL(video.url).searchParams.get('expire'));
      if (exp) expiresAt = exp * 1000 - 5 * 60 * 1000;
      failures.delete(id);
      if (!video) console.warn(`[streams] ${id} has no Drive transcode, using the original file`);
      const entry = video ? { video, audio, expiresAt } : { none: true, expiresAt: now + 30 * 60 * 1000 };
      resolved.set(id, entry);
      if (video) saveLinks();
      return entry;
    } catch (e) {
      // Transient (rate limit / network): retry soon with backoff instead of parking the video on the slow original
      const tries = (failures.get(id) || 0) + 1;
      failures.set(id, tries);
      if (/HTTP Error (429|503)/.test(e.message)) {
        pausedUntil = Date.now() + 45000;
        console.warn('[streams] Google is throttling lookups, warm-up paused 45s');
      } else {
        console.warn(`[streams] ${id} lookup failed (try ${tries}): ${String(e.message).slice(0, 160)}`);
      }
      const entry = { none: true, expiresAt: Date.now() + Math.min(60000, 4000 * 2 ** (tries - 1)) };
      resolved.set(id, entry);
      if (tries < 5) setTimeout(() => { if (!queue.includes(id)) queue.push(id); pump(); }, entry.expiresAt - Date.now() + 50);
      return entry;
    } finally {
      inflight.delete(id);
    }
  })();
  inflight.set(id, job);
  return job;
}

// Returns the entry, or null if it isn't ready within waitMs (caller falls back to the original file)
async function getStream(id, waitMs = 6000) {
  if (!process.env.VERCEL) bump(id);
  const p = resolveNow(id);
  const timeout = new Promise((r) => setTimeout(() => r(null), waitMs));
  const entry = await Promise.race([p, timeout]);
  return entry && !entry.none ? entry : null;
}

function pump() {
  if (process.env.VERCEL) return;
  const wait = pausedUntil - Date.now();
  if (wait > 0) {
    clearTimeout(pumpTimer);
    pumpTimer = setTimeout(pump, wait + 50);
    return;
  }
  while (active < WARM_CONCURRENCY && queue.length) {
    const id = queue.shift();
    const hit = resolved.get(id);
    if ((hit && hit.expiresAt > Date.now()) || inflight.has(id)) continue;
    active += 1;
    resolveNow(id).finally(() => {
      setTimeout(() => { active -= 1; pump(); }, WARM_GAP_MS);
    });
  }
}

// Move an id to the front of the warm-up line (it is about to be watched)
function bump(id) {
  const i = queue.indexOf(id);
  if (i > 0) queue.splice(i, 1);
  if (i !== 0) queue.unshift(id);
  pump();
}

function warmAll(ids) {
  for (const id of ids) {
    if (!id || id.startsWith('yt-')) continue;
    const w = findWorkById(id);
    if (w && w.ytId) continue;
    if (!queue.includes(id)) queue.push(id);
  }
  pump();
}

function streamStatus() {
  let ready = 0, none = 0;
  const now = Date.now();
  for (const e of resolved.values()) if (e.expiresAt > now) (e.none ? none++ : ready++);
  return { streamsReady: ready, streamsMissing: none, resolving: inflight.size, waiting: queue.length };
}


// ---------------- Thumbnails (RAM only, nothing on disk) ----------------
const thumbCache = new Map();
const THUMB_WIDTHS = [480, 960, 1280];
// Fast poster thumbnails from YouTube CDN first (oar2 native 9:16 for vertical Shorts, maxresdefault/hq720 for wide)
async function fetchThumb(id, w = 480) {
  const key = `${id}:${w}`;
  if (thumbCache.has(key)) return thumbCache.get(key);
  const work = findWorkById(id);
  const ytId = work && work.ytId ? work.ytId : (id.startsWith('yt-') && id.length === 14 ? id.slice(3) : '');
  const vertical = Boolean(work && !work.wide && !work.sq);
  const tries = [];
  if (ytId) {
    if (vertical) tries.push(`https://i.ytimg.com/vi/${encodeURIComponent(ytId)}/oar2.jpg`);
    tries.push(
      `https://i.ytimg.com/vi/${encodeURIComponent(ytId)}/maxresdefault.jpg`,
      `https://i.ytimg.com/vi/${encodeURIComponent(ytId)}/hq720.jpg`,
      `https://i.ytimg.com/vi/${encodeURIComponent(ytId)}/sddefault.jpg`,
      `https://i.ytimg.com/vi/${encodeURIComponent(ytId)}/hqdefault.jpg`
    );
  }
  if (!id.startsWith('yt-')) {
    tries.push(
      `https://lh3.googleusercontent.com/d/${encodeURIComponent(id)}=w${w}-rw`,
      `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w${w}`
    );
  }
  for (const url of tries) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': BROWSER_UA }, redirect: 'follow' });
      const type = r.headers.get('content-type') || '';
      if (!r.ok || !type.startsWith('image/')) continue;
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length <= 100) continue;
      if (thumbCache.size >= 400) thumbCache.delete(thumbCache.keys().next().value);
      const out = { buf, type };
      thumbCache.set(key, out);
      return out;
    } catch {
      // try the next source
    }
  }
  return null;
}

// ---------------- Routes ----------------
// Route: Main bento grid page
app.get('/', async (req, res) => {
  try {
    const data = loadCachedVideos();
    const content = cmsData();
    res.set('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=300').type('html').send(renderPage({ ...data, cms: content }, siteOrigin(req)));
  } catch (err) {
    res
      .status(500)
      .send(`<h1>Error loading videos</h1><pre>${escapeHtml(err.message)}</pre>`);
  }
});

// Route: Dedicated About Me page
app.get('/about', (req, res) => {
  try {
    const data = loadCachedVideos();
    const content = cmsData();
    res.set('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=300').type('html').send(renderAboutPage({ ...data, cms: content }, siteOrigin(req)));
  } catch (err) {
    res
      .status(500)
      .send(`<h1>Error loading page</h1><pre>${escapeHtml(err.message)}</pre>`);
  }
});

// Route: Ultra-lightweight local iframe video player (YouTube-first when ytId exists)
app.get('/embed/:id', async (req, res) => {
  const { id } = req.params;
  if (!isValidId(id)) return res.status(400).send('Invalid video ID');
  const video = findWorkById(id);
  if (!video) return res.status(404).send('Not found');
  const ytId = video.ytId || (id.startsWith('yt-') && id.length === 14 ? id.slice(3) : '');
  const f = ytId ? 'yt' : ((await getStream(id, 5000))?.video.formatId || 'orig');
  res
    .set('Cache-Control', 'no-store')
    .type('html')
    .send(renderEmbedPlayer(id, video.name || id, f, ytId, Boolean(video.bw)));
});

// Which file a player should use for this clip. The page asks once, then every byte range
// goes to /media/:id?f=<choice>, so one player never mixes the transcode with the original.
app.get('/api/src/:id', async (req, res) => {
  const { id } = req.params;
  if (!isValidId(id)) return res.status(400).end();
  if (!findWorkById(id)) return res.status(404).end();
  const stream = await getStream(id, 5000);
  res.set('Cache-Control', 'no-store').json({ f: stream ? stream.video.formatId : 'orig' });
});

// Route: Instant local poster thumbnail
app.get('/thumb/:id', async (req, res) => {
  const { id } = req.params;
  if (!isValidId(id)) return res.status(400).end();
  if (!findWorkById(id) && !adminSession(req)) return res.status(404).end();
  const want = Number(new URL(req.url, 'http://x').searchParams.get('w')) || 480;
  const w = THUMB_WIDTHS.includes(want) ? want : 480;
  const img = await fetchThumb(id, w);
  if (!img) return res.status(204).end();
  res
    .set({
      'Content-Type': img.type,
      'Content-Length': img.buf.length,
      'Cache-Control': 'public, max-age=604800, s-maxage=2592000, immutable',
    })
    .end(img.buf);
});

// Route: video stream. Drive's own 1080p/720p transcode, chunked <=2MB per range for Vercel, original as fallback
app.get('/media/:id', async (req, res) => {
  const { id } = req.params;
  if (!isValidId(id)) return res.status(400).send('Invalid video ID');
  if (!findWorkById(id)) return res.status(404).send('Not found');
  const f = new URL(req.url, 'http://x').searchParams.get('f');
  if (f !== 'orig') {
    let stream = await getStream(id, 10000);
    if (stream) {
      const ok = await proxyUpstream(req, res, stream.video.url, stream.video.headers, `DRIVE-${stream.video.formatId}`);
      if (ok) return;
      // Cached/cross-instance IP lock or expired signature: refresh once on this instance before falling back
      stream = await resolveNow(id, true);
      if (stream && !stream.none) {
        const ok2 = await proxyUpstream(req, res, stream.video.url, stream.video.headers, `DRIVE-${stream.video.formatId}`);
        if (ok2) return;
      }
    }
  }
  const driveUrl = `https://drive.usercontent.google.com/download?id=${encodeURIComponent(id)}&export=download&confirm=t`;
  await proxyUpstream(req, res, driveUrl, { 'User-Agent': BROWSER_UA }, 'DRIVE-ORIGINAL', true, 'video/mp4');
});

// Sound for the video-only stream: the player plays this in sync when unmuted
app.get('/audio/:id', async (req, res) => {
  const { id } = req.params;
  if (!isValidId(id)) return res.status(400).end();
  if (!findWorkById(id)) return res.status(404).end();
  let stream = await getStream(id, 8000);
  if (!stream || !stream.audio) return res.status(404).end();
  const ok = await proxyUpstream(req, res, stream.audio.url, stream.audio.headers, 'DRIVE-AUDIO', false, 'audio/mp4');
  if (ok) return;
  stream = await resolveNow(id, true);
  if (stream && stream.audio) {
    const ok2 = await proxyUpstream(req, res, stream.audio.url, stream.audio.headers, 'DRIVE-AUDIO', true, 'audio/mp4');
    if (ok2) return;
  }
  if (!res.headersSent) res.status(502).end();
});

function clampedRangeHeader(reqRange) {
  if (reqRange) {
    const m = String(reqRange).trim().match(/^bytes=(\d+)-(\d*)$/);
    if (m) {
      const start = Number(m[1]);
      const rawEnd = m[2] ? Number(m[2]) : null;
      const cappedEnd = rawEnd !== null && rawEnd >= start && (rawEnd - start + 1) <= MAX_PROXY_CHUNK
        ? rawEnd
        : start + MAX_PROXY_CHUNK - 1;
      return `bytes=${start}-${cappedEnd}`;
    }
    return reqRange;
  }
  return process.env.VERCEL ? `bytes=0-${MAX_PROXY_CHUNK - 1}` : null;
}

// Pipe a clamped upstream byte range (<=2 MB) to the client. Returns false (nothing sent) on a non-2xx so the caller can fall back.
async function proxyUpstream(req, res, url, headers, tag, final = false, defaultMime = 'video/mp4') {
  const controller = new AbortController();
  req.on('close', () => controller.abort());
  try {
    const h = { ...headers };
    const rng = clampedRangeHeader(req.headers.range);
    if (rng) h.Range = rng;
    let upstream = await fetch(url, { headers: h, redirect: 'follow', signal: controller.signal });
    let ct = upstream.headers.get('content-type') || '';
    // If Google Drive returns a virus-scan confirmation HTML page on large original files, follow its download URL
    if (upstream.ok && ct.includes('text/html')) {
      const html = await upstream.text();
      const actionMatch = html.match(/action="([^"]+)"/i);
      const inputs = [...html.matchAll(/name="([^"]+)"\s+value="([^"]*)"/gi)].map((m) => `${encodeURIComponent(m[1])}=${encodeURIComponent(m[2])}`);
      if (actionMatch && inputs.length) {
        const nextUrl = `${actionMatch[1].replace(/&amp;/g, '&')}?${inputs.join('&')}`;
        upstream = await fetch(nextUrl, { headers: h, redirect: 'follow', signal: controller.signal });
        ct = upstream.headers.get('content-type') || '';
      } else {
        if (final) res.status(502).send('Upstream returned HTML instead of video');
        return false;
      }
    }
    if (!upstream.ok && upstream.status !== 206) {
      if (final) res.status(upstream.status).end();
      return false;
    }
    if (!ct || ct === 'application/octet-stream' || ct.includes('text/html')) ct = defaultMime;
    const out = {
      'Content-Type': ct,
      'Accept-Ranges': upstream.headers.get('accept-ranges') || 'bytes',
      'X-Cache': tag,
      'Cache-Control': 'public, max-age=86400',
    };
    const cl = upstream.headers.get('content-length');
    const cr = upstream.headers.get('content-range');
    if (cl) out['Content-Length'] = cl;
    if (cr) out['Content-Range'] = cr;
    res.writeHead(upstream.status, out);
    if (!upstream.body) { res.end(); return true; }
    const body = Readable.fromWeb(upstream.body);
    body.on('error', () => { if (!res.writableEnded) res.end(); });
    body.pipe(res);
    return true;
  } catch (err) {
    if (err.name !== 'AbortError' && !res.headersSent && final) res.status(502).send('Error streaming video');
    return res.headersSent || err.name === 'AbortError';
  }
}

// Hot reload: each boot gets a new id; pages reload when they reconnect to a different one
app.get('/__livereload', (req, res) => {
  if (process.env.VERCEL) return res.status(404).end();
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-store',
    Connection: 'keep-alive',
  });
  res.flushHeaders();
  res.write(`retry: 300\ndata: ${BOOT_ID}\n\n`);
  const ping = setInterval(() => res.write(': ping\n\n'), 15000);
  req.on('close', () => clearInterval(ping));
});

// ---------------- Icons ----------------
// 180x180 PNG of the brand mark for iOS home screens (and as a /favicon.ico fallback)
const TOUCH_ICON = Buffer.from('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', 'base64');
const LOGO_FILE = path.join(__dirname, 'Logo.png');
const LOGO_BUF = (() => { try { return fs.readFileSync(LOGO_FILE); } catch { return null; } })();
const LOGO_TYPE = LOGO_BUF && LOGO_BUF[0] === 0xff && LOGO_BUF[1] === 0xd8 ? 'image/jpeg' : 'image/png';
function getLogoAsset() {
  const custom = cms.loadCustomLogo();
  if (custom) return custom;
  if (LOGO_BUF) return { buf: LOGO_BUF, type: LOGO_TYPE };
  return null;
}
app.get('/logo.png', (req, res) => {
  const asset = getLogoAsset();
  if (!asset) return res.status(404).send('Not found');
  res.set({ 'Content-Type': asset.type, 'Content-Length': asset.buf.length, 'Cache-Control': 'public, max-age=604800, stale-while-revalidate=86400' }).end(asset.buf);
});
for (const p of ['/apple-touch-icon.png', '/apple-touch-icon-precomposed.png', '/favicon.ico']) {
  app.get(p, (req, res) => {
    const asset = getLogoAsset();
    const buf = asset ? asset.buf : TOUCH_ICON;
    const type = asset ? asset.type : 'image/png';
    res.set({ 'Content-Type': type, 'Content-Length': buf.length, 'Cache-Control': 'public, max-age=604800, stale-while-revalidate=86400' }).end(buf);
  });
}

// Mansib's portrait for the About section (data/mansib.webp, 900x1200, EXIF stripped)
const PORTRAIT_FILE = path.join(__dirname, 'data', 'mansib.webp');
const PORTRAIT = (() => { try { return fs.readFileSync(PORTRAIT_FILE); } catch { return null; } })();
app.get('/mansib.webp', (req, res) => {
  if (!PORTRAIT) return res.status(404).send('Not found');
  res.set({ 'Content-Type': 'image/webp', 'Content-Length': PORTRAIT.length, 'Cache-Control': 'public, max-age=604800, s-maxage=2592000' }).end(PORTRAIT);
});

// Social link preview card (Open Graph / Twitter, data/og-preview.jpg, 1733x908)
const OG_PREVIEW_FILE = path.join(__dirname, 'data', 'og-preview.jpg');
const OG_PREVIEW = (() => { try { return fs.readFileSync(OG_PREVIEW_FILE); } catch { return null; } })();
app.get('/og-preview.jpg', (req, res) => {
  if (!OG_PREVIEW) return res.status(404).send('Not found');
  res.set({ 'Content-Type': 'image/jpeg', 'Content-Length': OG_PREVIEW.length, 'Cache-Control': 'public, max-age=604800, s-maxage=2592000' }).end(OG_PREVIEW);
});

// ---------------- Crawlers ----------------
function siteOrigin(req) {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/+$/, '');
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0] === 'https' ? 'https' : 'http';
  return `${proto}://${req.headers.host || `localhost:${PORT}`}`;
}
const xml = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

app.get('/google1ca05a72bd9fe76f.html', (req, res) => res.type('html').send('google-site-verification: google1ca05a72bd9fe76f.html'));

app.get('/robots.txt', (req, res) => {
  const o = siteOrigin(req);
  res.set('Cache-Control', 'public, s-maxage=3600').type('text/plain; charset=utf-8').send(
    ['User-agent: *', 'Allow: /', 'Disallow: /admin', 'Disallow: /admin/', 'Disallow: /api/', 'Disallow: /audio/', 'Disallow: /__livereload', '', `Sitemap: ${o}/sitemap.xml`, ''].join('\n')
  );
});

app.get('/sitemap.xml', (req, res) => {
  const o = siteOrigin(req);
  const data = loadCachedVideos();
  const content = cmsData();
  const vids = homeVideos({ ...data, cms: content });
  const blurbs = content.groupBlurbs || GROUP_BLURBS;
  const lastmod = (data?.crawledAt || new Date().toISOString()).slice(0, 10);
  const entries = vids.map((v) => {
    const cat = topFolder(v);
    const desc = `${cat}. ${blurbs[cat] || GROUP_BLURBS[cat] || 'Edited by Mansib Mazumder.'}`;
    return `    <video:video>
      <video:thumbnail_loc>${xml(`${o}/thumb/${encodeURIComponent(v.id)}`)}</video:thumbnail_loc>
      <video:title>${xml(cleanName(v.name))}</video:title>
      <video:description>${xml(desc)}</video:description>
      <video:player_loc>${xml(`${o}/embed/${encodeURIComponent(v.id)}`)}</video:player_loc>
      <video:family_friendly>yes</video:family_friendly>
    </video:video>`;
  });
  res.set('Cache-Control', 'public, s-maxage=300').type('application/xml; charset=utf-8').send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
  <url>
    <loc>${xml(o)}/</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
${entries.join('\n')}
  </url>
  <url>
    <loc>${xml(o)}/about</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
</urlset>
`);
});

app.get('/llms.txt', (req, res) => {
  const o = siteOrigin(req);
  const data = loadCachedVideos();
  const content = cmsData();
  const vids = homeVideos({ ...data, cms: content });
  const blurbs = content.groupBlurbs || GROUP_BLURBS;
  const groups = new Map();
  for (const v of vids) {
    const c = topFolder(v);
    if (!groups.has(c)) groups.set(c, []);
    groups.get(c).push(v);
  }
  const lines = [
    `# ${content.site?.brandName || 'Mansib Mazumder'}`,
    '',
    `> ${content.site?.metaDesc || META_DESC(vids.length)}`,
    '',
    `A single-page video editing portfolio featuring ${vids.length} selected works across ${groups.size} categories.`,
    '',
    '## Sections',
    '',
    ...QN_SECTIONS.map(([id, label]) => `- [${label}](${o}/#${id})`),
    `- [About](${o}/about)`,
    '',
    '## Work',
    '',
  ];
  for (const [cat, list] of groups) {
    lines.push(`### ${cat} (${list.length})`, '');
    const b = blurbs[cat] || GROUP_BLURBS[cat];
    if (b) lines.push(b, '');
    for (const v of list) lines.push(`- [${cleanName(v.name)}](${o}/embed/${encodeURIComponent(v.id)})`);
    lines.push('');
  }
  lines.push('## Optional', '', `- [Sitemap](${o}/sitemap.xml)`, `- [Robots](${o}/robots.txt)`, '');
  res.set('Cache-Control', 'public, s-maxage=300').type('text/plain; charset=utf-8').send(lines.join('\n'));
});

app.get('/api/status', (req, res) => {
  res.json(streamStatus());
});

app.post('/api/crawl', adminOnly(async (req, res) => {
  if (process.env.VERCEL) return res.status(404).end();
  if (crawlInProgress) {
    return res.status(409).json({ error: 'A crawl is already in progress.' });
  }
  const folderUrl = String(req.body?.url || DEFAULT_FOLDER_URL).trim();
  if (!/^https:\/\/drive\.google\.com\/drive\/(u\/\d+\/)?folders\/[a-zA-Z0-9_-]{8,128}/.test(folderUrl)) {
    return res.status(400).json({ error: 'Folder URL must be a valid https://drive.google.com/drive/folders/... link.' });
  }
  crawlInProgress = true;
  try {
    const result = await crawlGoogleDrive(folderUrl);
    warmAll(pageVideoIds({ ...result, cms: cmsData() }));
    res.json({
      ok: true,
      totalVideos: result.totalVideos,
      totalFolders: result.totalFolders,
      crawledAt: result.crawledAt,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    crawlInProgress = false;
  }
}, { csrf: true }));

async function start() {
  const boot = auth.bootstrapAdmin();
  if (boot.created && boot.initialPassword) {
    console.log(`[admin] First-run account "${boot.admin.username}" created with one-time password: ${boot.initialPassword}`);
    console.log('[admin] Please change this password immediately in Admin -> Site, SEO & Security.');
  }
  const content = cmsData();
  const data = loadCachedVideos();
  warmAll(pageVideoIds({ ...data, cms: content })); // resolve stream links in RAM (metadata only, no video download)
  app.listen(PORT, HOST, () => {
    console.log(`[server] Mansib Mazumder running on http://localhost:${PORT} (bound to ${HOST})`);
  });
}

// `node server.js --crawl [folderUrl]` refreshes data/videos.json and exits
if (process.argv.includes('--crawl')) {
  const target = process.argv[process.argv.indexOf('--crawl') + 1] || DEFAULT_FOLDER_URL;
  crawlGoogleDrive(target).then(() => process.exit(0), (err) => {
    console.error('[crawler] Fatal error:', err);
    process.exit(1);
  });
} else if (process.env.VERCEL) {
  module.exports = (req, res) => app.handle(req, res);
} else {
  start().catch((err) => {
    console.error('[server] Failed to start:', err);
    process.exit(1);
  });
}
