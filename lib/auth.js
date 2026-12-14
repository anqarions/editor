const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const ADMIN_FILE = path.join(__dirname, '..', 'data', 'admin.json');
const TMP_ADMIN_FILE = '/tmp/editor-admin.json';
const SESSION_TTL = 7 * 24 * 60 * 60 * 1000;
const DEFAULT_ITERATIONS = 100000;
const NEW_ITERATIONS = 120000;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_FAILS = 6;

const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');
const loginAttempts = new Map();

function envAdmin() {
  const username = String(process.env.ADMIN_USER || '').trim() || 'admin';
  const envPass = String(process.env.ADMIN_PASS || '');
  if (!envPass) return null;
  const salt = 'env-salt-' + crypto.createHash('sha256').update(`${username}:${envPass}`).digest('hex').slice(0, 24);
  const hash = hashPassword(envPass, salt, DEFAULT_ITERATIONS);
  return {
    username,
    salt,
    hash,
    iterations: DEFAULT_ITERATIONS,
    tokenVersion: 1,
    sessionSecret: String(process.env.ADMIN_SECRET || '').trim() || crypto.createHmac('sha256', 'vercel-env-session').update(hash).digest('hex'),
    mustChangePassword: false,
    fromEnv: true,
  };
}

function hasAdminConfigured() {
  return Boolean(loadAdmin());
}

function hashPassword(password, salt, iterations = DEFAULT_ITERATIONS) {
  return crypto.pbkdf2Sync(String(password), String(salt), iterations, 64, 'sha512').toString('hex');
}

function generateSalt() {
  return crypto.randomBytes(16).toString('hex');
}

function safeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || a.length !== b.length || a.length % 2 !== 0) return false;
  try {
    const ba = Buffer.from(a, 'hex');
    const bb = Buffer.from(b, 'hex');
    return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
  } catch {
    return false;
  }
}

function safeEqualStr(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const ba = Buffer.from(a, 'utf8');
  const bb = Buffer.from(b, 'utf8');
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

function loadAdmin() {
  if (process.env.VERCEL) {
    try {
      const tmp = JSON.parse(fs.readFileSync(TMP_ADMIN_FILE, 'utf8'));
      if (tmp && tmp.username && tmp.hash) return tmp;
    } catch { /* fall through */ }
    const fromEnv = envAdmin();
    if (fromEnv) return fromEnv;
  }
  try {
    return JSON.parse(fs.readFileSync(ADMIN_FILE, 'utf8'));
  } catch {
    return envAdmin();
  }
}

function saveAdmin(admin) {
  const target = process.env.VERCEL ? TMP_ADMIN_FILE : ADMIN_FILE;
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const tmp = `${target}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(admin, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmp, target);
}

function getSecret() {
  const envSecret = String(process.env.ADMIN_SECRET || '').trim();
  if (envSecret.length >= 16) return envSecret;
  const admin = loadAdmin();
  if (admin && typeof admin.sessionSecret === 'string' && admin.sessionSecret.length >= 32) {
    return admin.sessionSecret;
  }
  if (admin) {
    const sessionSecret = crypto.randomBytes(32).toString('hex');
    try {
      saveAdmin({ ...admin, sessionSecret, tokenVersion: admin.tokenVersion || 1 });
      return sessionSecret;
    } catch {
      return EPHEMERAL_SECRET;
    }
  }
  return EPHEMERAL_SECRET;
}

function bootstrapAdmin() {
  const existing = loadAdmin();
  if (existing) {
    if (!existing.sessionSecret || !existing.tokenVersion) {
      try {
        saveAdmin({
          ...existing,
          sessionSecret: existing.sessionSecret || crypto.randomBytes(32).toString('hex'),
          tokenVersion: existing.tokenVersion || 1,
        });
      } catch {
        // read-only filesystem (e.g., serverless)
      }
    }
    return { created: false, admin: loadAdmin() };
  }
  const envUser = String(process.env.ADMIN_USER || '').trim() || 'admin';
  const envPass = String(process.env.ADMIN_PASS || '').trim();
  const generatedPass = envPass || crypto.randomBytes(12).toString('base64url');
  const salt = generateSalt();
  const record = {
    username: envUser,
    salt,
    hash: hashPassword(generatedPass, salt, NEW_ITERATIONS),
    iterations: NEW_ITERATIONS,
    tokenVersion: 1,
    sessionSecret: crypto.randomBytes(32).toString('hex'),
    mustChangePassword: !envPass,
    createdAt: new Date().toISOString(),
  };
  saveAdmin(record);
  return { created: true, admin: record, initialPassword: envPass ? null : generatedPass };
}

function verifyPassword(password, admin) {
  if (!admin || typeof password !== 'string' || !admin.salt || !admin.hash) return false;
  const iters = Number(admin.iterations) > 0 ? Number(admin.iterations) : DEFAULT_ITERATIONS;
  const candidate = hashPassword(password, admin.salt, iters);
  return safeEqualHex(candidate, admin.hash);
}

function verifyAdmin(username, password) {
  const admin = loadAdmin();
  if (!admin || typeof username !== 'string' || !safeEqualStr(admin.username, username.trim())) {
    // Perform dummy PBKDF2 work to reduce username-enumeration timing differences
    hashPassword(String(password || ''), '00112233445566778899aabbccddeeff', DEFAULT_ITERATIONS);
    return false;
  }
  return verifyPassword(password, admin);
}

function isUsingDefaultPassword(admin) {
  if (!admin) return false;
  return admin.mustChangePassword === true || (admin.username === 'admin' && verifyPassword('admin123', admin));
}

function signPayload(payloadObj) {
  const payload = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSecret()).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

function createSession(username) {
  const admin = loadAdmin();
  const now = Date.now();
  const payload = {
    u: String(username),
    jti: crypto.randomBytes(16).toString('hex'),
    ver: (admin && Number(admin.tokenVersion)) || 1,
    iat: now,
    exp: now + SESSION_TTL,
  };
  return signPayload(payload);
}

function verifySessionCookie(cookieValue) {
  if (typeof cookieValue !== 'string' || !cookieValue) return null;
  const dot = cookieValue.lastIndexOf('.');
  if (dot <= 0) return null;
  const payloadB64 = cookieValue.slice(0, dot);
  const sig = cookieValue.slice(dot + 1);
  const expected = crypto.createHmac('sha256', getSecret()).update(payloadB64).digest('hex');
  if (!safeEqualHex(sig, expected)) return null;
  let data;
  try {
    data = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
  if (!data || typeof data.u !== 'string' || typeof data.jti !== 'string') return null;
  if (typeof data.exp !== 'number' || data.exp < Date.now()) return null;
  const admin = loadAdmin();
  if (!admin || !safeEqualStr(admin.username, data.u)) return null;
  const currentVer = Number(admin.tokenVersion) || 1;
  if (Number(data.ver) !== currentVer) return null;
  const revoked = Array.isArray(admin.revokedTokens) ? admin.revokedTokens : [];
  if (revoked.some((r) => r && r.jti === data.jti)) return null;
  return { username: data.u, jti: data.jti, ver: currentVer, iat: data.iat, exp: data.exp };
}

function destroySession(cookieValue) {
  const sess = verifySessionCookie(cookieValue);
  if (!sess) return;
  const admin = loadAdmin();
  if (!admin) return;
  const now = Date.now();
  const revoked = (Array.isArray(admin.revokedTokens) ? admin.revokedTokens : [])
    .filter((r) => r && typeof r.exp === 'number' && r.exp > now)
    .slice(-99);
  revoked.push({ jti: sess.jti, exp: sess.exp });
  try {
    saveAdmin({ ...admin, revokedTokens: revoked });
  } catch {
    // ignore read-only fs
  }
}

function revokeAllSessions() {
  const admin = loadAdmin();
  if (!admin) return;
  saveAdmin({
    ...admin,
    tokenVersion: (Number(admin.tokenVersion) || 1) + 1,
    revokedTokens: [],
  });
}

function updateCredentials({ currentPassword, newUsername, newPassword }) {
  const admin = loadAdmin();
  if (!admin || !verifyPassword(currentPassword, admin)) {
    return { ok: false, status: 401, error: 'Current password is incorrect.' };
  }
  const uname = typeof newUsername === 'string' && newUsername.trim() ? newUsername.trim() : admin.username;
  if (!/^[a-zA-Z0-9._-]{3,32}$/.test(uname)) {
    return { ok: false, status: 400, error: 'Username must be 3-32 characters (letters, numbers, ., _, -).' };
  }
  let nextSalt = admin.salt;
  let nextHash = admin.hash;
  let nextIters = Number(admin.iterations) || DEFAULT_ITERATIONS;
  let changedPassword = false;
  if (typeof newPassword === 'string' && newPassword.length > 0) {
    if (newPassword.length < 10) {
      return { ok: false, status: 400, error: 'New password must be at least 10 characters.' };
    }
    if (newPassword.length > 128) {
      return { ok: false, status: 400, error: 'New password is too long.' };
    }
    nextSalt = generateSalt();
    nextHash = hashPassword(newPassword, nextSalt, NEW_ITERATIONS);
    nextIters = NEW_ITERATIONS;
    changedPassword = true;
  }
  const updated = {
    ...admin,
    username: uname,
    salt: nextSalt,
    hash: nextHash,
    iterations: nextIters,
    tokenVersion: (Number(admin.tokenVersion) || 1) + 1,
    revokedTokens: [],
    mustChangePassword: false,
    updatedAt: new Date().toISOString(),
  };
  saveAdmin(updated);
  return { ok: true, username: uname, changedPassword };
}

function csrfTokenFor(session) {
  if (!session || !session.jti) return '';
  return crypto
    .createHmac('sha256', getSecret())
    .update(`csrf:${session.jti}:${session.ver}:${session.username}`)
    .digest('hex');
}

function verifyCsrf(session, token) {
  if (!session || typeof token !== 'string' || !token) return false;
  return safeEqualHex(token.trim(), csrfTokenFor(session));
}

function createLoginNonce() {
  const ts = Date.now();
  const rnd = crypto.randomBytes(16).toString('hex');
  const raw = `${rnd}.${ts}`;
  const sig = crypto.createHmac('sha256', getSecret()).update(`login:${raw}`).digest('hex');
  return `${raw}.${sig}`;
}

function verifyLoginNonce(cookieNonce, formNonce) {
  if (typeof cookieNonce !== 'string' || typeof formNonce !== 'string') return false;
  if (!safeEqualStr(cookieNonce, formNonce)) return false;
  const parts = formNonce.split('.');
  if (parts.length !== 3) return false;
  const [rnd, tsStr, sig] = parts;
  const ts = Number(tsStr);
  if (!Number.isFinite(ts) || Date.now() - ts > 30 * 60 * 1000 || ts > Date.now() + 60000) return false;
  const expected = crypto.createHmac('sha256', getSecret()).update(`login:${rnd}.${tsStr}`).digest('hex');
  return safeEqualHex(sig, expected);
}

function parseCookies(header) {
  if (!header) return {};
  const out = {};
  for (const part of header.split(';')) {
    const eq = part.indexOf('=');
    if (eq > 0) out[part.slice(0, eq).trim()] = part.slice(eq + 1).trim();
  }
  return out;
}

function clientIp(req) {
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return fwd || req.socket?.remoteAddress || 'unknown';
}

function pruneAttempts(now) {
  for (const [k, v] of loginAttempts.entries()) {
    if (now - v.firstAt > RATE_WINDOW_MS && (!v.blockedUntil || v.blockedUntil < now)) {
      loginAttempts.delete(k);
    }
  }
}

function checkLoginRate(ip) {
  const now = Date.now();
  pruneAttempts(now);
  const rec = loginAttempts.get(ip);
  if (!rec) return { allowed: true, retryAfterSec: 0 };
  if (rec.blockedUntil && rec.blockedUntil > now) {
    return { allowed: false, retryAfterSec: Math.ceil((rec.blockedUntil - now) / 1000) };
  }
  return { allowed: true, retryAfterSec: 0 };
}

function recordLoginFailure(ip) {
  const now = Date.now();
  const prev = loginAttempts.get(ip);
  const rec = !prev || now - prev.firstAt > RATE_WINDOW_MS ? { count: 0, firstAt: now, blockedUntil: 0 } : prev;
  rec.count += 1;
  if (rec.count >= RATE_MAX_FAILS) {
    rec.blockedUntil = now + RATE_WINDOW_MS;
  }
  loginAttempts.set(ip, rec);
  return rec;
}

function clearLoginFailures(ip) {
  loginAttempts.delete(ip);
}

module.exports = {
  hasAdminConfigured,
  ADMIN_FILE,
  SESSION_TTL,
  loadAdmin,
  saveAdmin,
  bootstrapAdmin,
  verifyAdmin,
  verifyPassword,
  isUsingDefaultPassword,
  createSession,
  verifySessionCookie,
  destroySession,
  revokeAllSessions,
  updateCredentials,
  csrfTokenFor,
  verifyCsrf,
  createLoginNonce,
  verifyLoginNonce,
  parseCookies,
  clientIp,
  checkLoginRate,
  recordLoginFailure,
  clearLoginFailures,
  hashPassword,
};
