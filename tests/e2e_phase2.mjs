/**
 * SnapBox — Phase 02 End-to-End Automated Verification Suite (SB-P2-011)
 * Verifies T01..T12 covering Liveness, Auth Triggers/Hooks, Profile Validation,
 * SEC-01, SEC-02, SEC-04, SEC-05, CFG-01, BUG-01..BUG-05b, and Atomic Cleanup.
 *
 * ZERO SECRET EXPOSURE: Reads .env in-memory only; never prints secrets or raw JWTs.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const BACKEND_URL = 'http://127.0.0.1:3001';
const KONG_URL = 'http://127.0.0.1:8000';
const FRONTEND_URL = 'http://127.0.0.1:5173';
const N8N_URL = 'http://127.0.0.1:5678';

// 1x1 transparent PNG (68 bytes)
const PNG_1X1_B64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
const VALID_PNG_DATA_URL = `data:image/png;base64,${PNG_1X1_B64}`;
const INVALID_MAGIC_DATA_URL = `data:image/png;base64,${Buffer.from(
  'NOT_A_VALID_IMAGE_BINARY_PAYLOAD_1234567890'
).toString('base64')}`;

function loadDotEnv() {
  const envPath = path.resolve(process.cwd(), '.env');
  const raw = fs.readFileSync(envPath, 'utf8');
  const env = {};
  for (const line of raw.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (m) {
      env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
    }
  }
  return env;
}

const env = loadDotEnv();
const ANON_KEY = env.ANON_KEY;
const SERVICE_ROLE_KEY = env.SERVICE_ROLE_KEY;
const JWT_SECRET = env.JWT_SECRET;

if (!ANON_KEY || !SERVICE_ROLE_KEY || !JWT_SECRET) {
  console.error('[FATAL] Missing required keys in .env');
  process.exit(1);
}

/**
 * Standard psql helper using execFileSync array args and SQL via stdin (Anti-Quoting Bug)
 */
function runPsql(sql) {
  return execFileSync(
    'docker',
    [
      'exec',
      '-i',
      'snapbox-db',
      'sh',
      '-c',
      'PGPASSWORD="$POSTGRES_PASSWORD" psql -v ON_ERROR_STOP=1 -U postgres -d postgres -tA',
    ],
    { input: sql, encoding: 'utf8' }
  ).trim();
}

function getUploadsFileCount() {
  const out = execFileSync(
    'docker',
    ['exec', 'snapbox-backend', 'sh', '-c', 'find /app/uploads -type f | wc -l'],
    { encoding: 'utf8' }
  ).trim();
  return parseInt(out, 10);
}

function b64u(obj) {
  return Buffer.from(JSON.stringify(obj)).toString('base64url');
}

function decodeJwtPayload(token) {
  const parts = token.split('.');
  return JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
}

function signJwtWithHS256(alg, subId, email, { emptySig = false } = {}) {
  const header = b64u({ alg, typ: 'JWT' });
  const payload = b64u({
    sub: subId,
    email,
    role: 'authenticated',
    user_role: 'user',
    exp: Math.floor(Date.now() / 1000) + 3600,
  });
  if (emptySig) {
    return `${header}.${payload}.`;
  }
  const sig = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${payload}`)
    .digest('base64url');
  return `${header}.${payload}.${sig}`;
}

function getGlobalCounts(userId) {
  const raw = runPsql(
    `SELECT (SELECT count(*) FROM public.sessions) || '|' || ` +
      `(SELECT count(*) FROM public.photos) || '|' || ` +
      `(SELECT count(*) FROM public.strips) || '|' || ` +
      `(SELECT count(*) FROM public.sessions WHERE created_by = '${userId}' OR user_id = '${userId}');`
  );
  const [sessions, photos, strips, userSessions] = raw.split('|').map((v) => parseInt(v, 10));
  return { sessions, photos, strips, userSessions };
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

async function main() {
  const ts = Date.now();
  const prefix = `e2e_p2_${ts}`;
  const emailA = `${prefix}_a@snapbox.local`;
  const emailB = `${prefix}_b@snapbox.local`;
  const emailAdmin = `${prefix}_admin@snapbox.local`;
  // Per-run ephemeral random password (never printed)
  const password = `E2e!${crypto.randomBytes(18).toString('base64url')}9a`;

  const createdUserIds = [];
  const createdSessions = []; // { id, token }
  const results = [];

  async function runTest(id, title, fn) {
    try {
      const detail = await fn();
      console.log(`[PASS] ${id} — ${title}${detail ? ` (${detail})` : ''}`);
      results.push({ id, title, passed: true });
    } catch (err) {
      console.error(`[FAIL] ${id} — ${title}: ${err.message}`);
      results.push({ id, title, passed: false, error: err.message });
      throw err;
    }
  }

  let userAId = null;
  let userBId = null;
  let userAdminId = null;
  let jwtUserA = null;
  let jwtUserB = null;
  let jwtAdmin = null;
  let sessionIdA = null;
  let stripIdA = null;
  let uploadsBaselineBeforeT05 = getUploadsFileCount();

  let testSuiteError = null;
  let cleanupPassed = false;

  try {
    // ─── T01: Runtime Liveness ────────────────────────────────────────────────
    await runTest('T01', 'Runtime Liveness (/health, /health/supabase, frontend, n8n)', async () => {
      const hRes = await fetch(`${BACKEND_URL}/health`);
      const hJson = await hRes.json();
      assert(hRes.status === 200, `Expected /health 200, got ${hRes.status}`);
      assert(
        typeof hJson.phase === 'string' && hJson.phase.includes('Phase 2'),
        `Expected phase to include 'Phase 2', got '${hJson.phase}'`
      );

      const hsRes = await fetch(`${BACKEND_URL}/health/supabase`);
      const hsJson = await hsRes.json();
      assert(hsRes.status === 200 && hsJson.status === 'ok', 'Expected /health/supabase 200 ok');

      const feRes = await fetch(`${FRONTEND_URL}/`);
      assert(feRes.status === 200, `Expected frontend 200, got ${feRes.status}`);

      const n8nRes = await fetch(`${N8N_URL}/healthz`);
      assert(n8nRes.status === 200, `Expected n8n /healthz 200, got ${n8nRes.status}`);

      return `health=${hRes.status}, supabase=${hsJson.status}, frontend=${feRes.status}, n8n=${n8nRes.status}`;
    });

    // ─── T02: Auth Signup Trigger & Custom Token Hook ─────────────────────────
    await runTest('T02', 'Auth Signup Trigger (handle_new_user) & Custom Token Hook', async () => {
      async function signup(email, fullName) {
        const res = await fetch(`${KONG_URL}/auth/v1/signup`, {
          method: 'POST',
          headers: { apikey: ANON_KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, data: { full_name: fullName } }),
        });
        const data = await res.json();
        const uid = data?.user?.id || data?.id;
        assert(res.status === 200 && uid, `Signup failed for ${email}: HTTP ${res.status}`);
        createdUserIds.push(uid);
        return uid;
      }

      userAId = await signup(emailA, 'User A Initial');
      userBId = await signup(emailB, 'User B Initial');
      userAdminId = await signup(emailAdmin, 'User Admin Initial');

      async function login(email) {
        const res = await fetch(`${KONG_URL}/auth/v1/token?grant_type=password`, {
          method: 'POST',
          headers: { apikey: ANON_KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        assert(res.status === 200 && data.access_token, `Login failed for ${email}: HTTP ${res.status}`);
        return data.access_token;
      }

      jwtUserA = await login(emailA);
      jwtUserB = await login(emailB);

      const claimsA = decodeJwtPayload(jwtUserA);
      assert(claimsA.user_role === 'user', `Expected JWT user_role='user', got '${claimsA.user_role}'`);

      const meRes = await fetch(`${BACKEND_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${jwtUserA}` },
      });
      const meJson = await meRes.json();
      assert(meRes.status === 200 && meJson?.data?.role === 'user', 'Expected /api/auth/me 200 role=user');

      const dbCounts = runPsql(
        `SELECT (SELECT count(*) FROM public.profiles WHERE id = '${userAId}' AND role = 'user') || '|' || (SELECT count(*) FROM public.user_roles WHERE user_id = '${userAId}' AND role = 'user');`
      );
      assert(dbCounts === '1|1', `Expected profiles|user_roles count 1|1, got ${dbCounts}`);

      return `jwt.user_role=${claimsA.user_role}, me.role=${meJson.data.role}, db=${dbCounts}`;
    });

    // ─── T03: Validasi Profil (PATCH /api/auth/profile) ───────────────────────
    await runTest('T03', 'Profile Validation (PATCH /api/auth/profile)', async () => {
      const badRes = await fetch(`${BACKEND_URL}/api/auth/profile`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${jwtUserA}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: '   ' }),
      });
      const badJson = await badRes.json();
      assert(
        badRes.status === 400 && badJson.error === 'INVALID_FULL_NAME',
        `Expected 400 INVALID_FULL_NAME, got ${badRes.status} ${badJson.error}`
      );

      const okRes = await fetch(`${BACKEND_URL}/api/auth/profile`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${jwtUserA}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: 'E2E User A' }),
      });
      const okJson = await okRes.json();
      assert(
        okRes.status === 200 && okJson?.data?.full_name === 'E2E User A',
        `Expected 200 full_name='E2E User A', got ${okRes.status}`
      );

      return `blank=${badRes.status} (${badJson.error}), valid=${okRes.status} ('${okJson.data.full_name}')`;
    });

    // ─── T04: Penolakan ?token= (SEC-04) & Validasi Algoritma JWT (SEC-05) ────
    await runTest('T04', 'Query ?token= Rejection (SEC-04) & JWT Alg Validation (SEC-05)', async () => {
      const qRes = await fetch(`${BACKEND_URL}/api/auth/me?token=${encodeURIComponent(jwtUserA)}`);
      assert(qRes.status === 401, `Expected ?token= without Bearer to return 401, got ${qRes.status}`);

      // Positive control: valid HS256 header + valid HMAC-SHA256 signature -> MUST be 200
      const validControlJwt = signJwtWithHS256('HS256', userAId, emailA);
      const ctrlRes = await fetch(`${BACKEND_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${validControlJwt}` },
      });
      assert(
        ctrlRes.status === 200,
        `Positive control HS256 JWT with valid HMAC-SHA256 sig must return 200, got ${ctrlRes.status}`
      );

      // alg: "HS512" with valid HMAC-SHA256 signature -> MUST be 401
      const hs512ValidSig = signJwtWithHS256('HS512', userAId, emailA);
      const hs512Res = await fetch(`${BACKEND_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${hs512ValidSig}` },
      });
      assert(
        hs512Res.status === 401,
        `Expected alg=HS512 with valid HS256 sig to return 401, got ${hs512Res.status}`
      );

      // alg: "none" with valid HMAC-SHA256 signature -> MUST be 401
      const noneValidSig = signJwtWithHS256('none', userAId, emailA);
      const noneValidRes = await fetch(`${BACKEND_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${noneValidSig}` },
      });
      assert(
        noneValidRes.status === 401,
        `Expected alg=none with valid HS256 sig to return 401, got ${noneValidRes.status}`
      );

      // alg: "none" with empty signature -> MUST be 401
      const noneEmptySig = signJwtWithHS256('none', userAId, emailA, { emptySig: true });
      const noneEmptyRes = await fetch(`${BACKEND_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${noneEmptySig}` },
      });
      assert(
        noneEmptyRes.status === 401,
        `Expected alg=none with empty sig to return 401, got ${noneEmptyRes.status}`
      );

      return `queryToken=${qRes.status}, controlHS256=${ctrlRes.status}, algHS512_validSig=${hs512Res.status}, algNone_validSig=${noneValidRes.status}, algNone_emptySig=${noneEmptyRes.status}`;
    });

    // ─── T05: RLS public.strips Anonim & Isolasi User A vs User B (SEC-02) ────
    await runTest('T05', 'RLS public.strips Anon & User A vs User B Isolation (SEC-02)', async () => {
      uploadsBaselineBeforeT05 = getUploadsFileCount();

      const createRes = await fetch(`${BACKEND_URL}/api/photos/sessions`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${jwtUserA}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_name: 'E2E User A Session',
          template_name: 'classic_vertical',
          background_color: '#FFFFFF',
          original_photos: [VALID_PNG_DATA_URL],
          strip_photo: VALID_PNG_DATA_URL,
        }),
      });
      const createJson = await createRes.json();
      assert(createRes.status === 201 && createJson?.data?.session_id, `Expected 201 session create, got ${createRes.status}`);
      sessionIdA = createJson.data.session_id;
      stripIdA = createJson.data.strip_id;
      createdSessions.push({ id: sessionIdA, token: jwtUserA });

      // Anon GET /rest/v1/strips
      const anonRes = await fetch(`${KONG_URL}/rest/v1/strips?select=id`, {
        headers: { apikey: ANON_KEY, Authorization: `Bearer ${ANON_KEY}` },
      });
      let anonRows = -1;
      if (anonRes.status === 200) {
        const arr = await anonRes.json();
        anonRows = Array.isArray(arr) ? arr.length : -1;
        assert(anonRows === 0, `Anon GET /rest/v1/strips leaked ${anonRows} rows!`);
      } else {
        assert(anonRes.status === 401 || anonRes.status === 403, `Unexpected anon status ${anonRes.status}`);
      }

      // User B GET /rest/v1/strips?id=eq.<stripIdA>
      const bStripRes = await fetch(`${KONG_URL}/rest/v1/strips?id=eq.${stripIdA}&select=id`, {
        headers: { apikey: ANON_KEY, Authorization: `Bearer ${jwtUserB}` },
      });
      let bRows = -1;
      if (bStripRes.status === 200) {
        const arr = await bStripRes.json();
        bRows = Array.isArray(arr) ? arr.length : -1;
        assert(bRows === 0, `User B read User A's strip (${bRows} rows)!`);
      } else {
        assert(bStripRes.status === 401 || bStripRes.status === 403, `Unexpected userB strip status ${bStripRes.status}`);
      }

      // User B GET /api/photos/sessions/<sessionIdA>
      const bSessRes = await fetch(`${BACKEND_URL}/api/photos/sessions/${sessionIdA}`, {
        headers: { Authorization: `Bearer ${jwtUserB}` },
      });
      assert(
        bSessRes.status === 403 || bSessRes.status === 404,
        `Expected User B GET User A session to return 403/404, got ${bSessRes.status}`
      );

      return `anonStrips=${anonRes.status}(rows=${anonRows}), userBStrips=${bStripRes.status}(rows=${bRows}), userBSession=${bSessRes.status}`;
    });

    // ─── T06: RPC set_user_role Ditolak untuk anon & User Reguler (SEC-01) ────
    await runTest('T06', 'RPC set_user_role Rejected for anon & Regular User (SEC-01)', async () => {
      const anonRpc = await fetch(`${KONG_URL}/rest/v1/rpc/set_user_role`, {
        method: 'POST',
        headers: {
          apikey: ANON_KEY,
          Authorization: `Bearer ${ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ target_email: emailA, new_role: 'admin' }),
      });
      assert(anonRpc.status >= 400, `Expected anon RPC set_user_role >=400, got ${anonRpc.status}`);

      const userRpc = await fetch(`${KONG_URL}/rest/v1/rpc/set_user_role`, {
        method: 'POST',
        headers: {
          apikey: ANON_KEY,
          Authorization: `Bearer ${jwtUserA}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ target_email: emailA, new_role: 'admin' }),
      });
      assert(userRpc.status >= 400, `Expected userA RPC set_user_role >=400, got ${userRpc.status}`);

      const roleInDb = runPsql(`SELECT role FROM public.profiles WHERE id = '${userAId}';`);
      assert(roleInDb === 'user', `Expected userA role in DB to remain 'user', got '${roleInDb}'`);

      return `anonRpc=${anonRpc.status}, userRpc=${userRpc.status}, dbRole=${roleInDb}`;
    });

    // ─── T07: Validasi UUID, Template & Jumlah Foto (BUG-03) ──────────────────
    await runTest('T07', 'UUID, Template & Photo Count Validation (BUG-03)', async () => {
      const uuidRes = await fetch(`${BACKEND_URL}/api/photos/sessions/not-a-uuid`, {
        headers: { Authorization: `Bearer ${jwtUserA}` },
      });
      const uuidJson = await uuidRes.json();
      assert(uuidRes.status === 400 && uuidJson.error === 'INVALID_UUID', 'Expected 400 INVALID_UUID');

      const tplRes = await fetch(`${BACKEND_URL}/api/photos/sessions`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${jwtUserA}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          template_name: 'non_existent_template',
          original_photos: [VALID_PNG_DATA_URL],
          strip_photo: VALID_PNG_DATA_URL,
        }),
      });
      const tplJson = await tplRes.json();
      assert(tplRes.status === 400 && tplJson.error === 'INVALID_TEMPLATE', 'Expected 400 INVALID_TEMPLATE');

      const emptyPhotosRes = await fetch(`${BACKEND_URL}/api/photos/sessions`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${jwtUserA}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          template_name: 'classic_vertical',
          original_photos: [],
          strip_photo: VALID_PNG_DATA_URL,
        }),
      });
      assert(emptyPhotosRes.status === 400, 'Expected 400 for 0 photos');

      const ninePhotosRes = await fetch(`${BACKEND_URL}/api/photos/sessions`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${jwtUserA}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          template_name: 'classic_vertical',
          original_photos: Array(9).fill(VALID_PNG_DATA_URL),
          strip_photo: VALID_PNG_DATA_URL,
        }),
      });
      assert(ninePhotosRes.status === 400, 'Expected 400 for 9 photos');

      return `uuid=${uuidRes.status}, tpl=${tplRes.status}, count0=${emptyPhotosRes.status}, count9=${ninePhotosRes.status}`;
    });

    // ─── T08: Atomic Rollback DB + Disk (BUG-01) ──────────────────────────────
    await runTest('T08', 'Atomic Rollback DB + Disk after Partial Write (BUG-01)', async () => {
      const before = getGlobalCounts(userAId);
      const filesBefore = getUploadsFileCount();

      // Photo #1 is valid PNG (written to disk & inserted into public.photos after public.sessions insert),
      // Photo #2 fails magic bytes validation -> triggers full DB + disk rollback in catch block.
      const badImgRes = await fetch(`${BACKEND_URL}/api/photos/sessions`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${jwtUserA}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_name: 'Should Rollback After Partial Write',
          template_name: 'classic_vertical',
          original_photos: [VALID_PNG_DATA_URL, INVALID_MAGIC_DATA_URL],
          strip_photo: VALID_PNG_DATA_URL,
        }),
      });
      const badImgJson = await badImgRes.json();
      assert(
        badImgRes.status === 400 && badImgJson.error === 'INVALID_IMAGE_DATA',
        `Expected 400 INVALID_IMAGE_DATA, got ${badImgRes.status} ${badImgJson.error}`
      );

      const after = getGlobalCounts(userAId);
      const filesAfter = getUploadsFileCount();

      const dSessions = after.sessions - before.sessions;
      const dPhotos = after.photos - before.photos;
      const dStrips = after.strips - before.strips;
      const dUserSessions = after.userSessions - before.userSessions;
      const dFiles = filesAfter - filesBefore;

      assert(dSessions === 0, `Expected global sessions delta 0, got ${dSessions}`);
      assert(dPhotos === 0, `Expected global photos delta 0, got ${dPhotos}`);
      assert(dStrips === 0, `Expected global strips delta 0, got ${dStrips}`);
      assert(dUserSessions === 0, `Expected userA sessions delta 0, got ${dUserSessions}`);
      assert(dFiles === 0, `Expected disk files delta 0, got ${dFiles}`);

      return `status=${badImgRes.status} (${badImgJson.error}), delta{sessions=${dSessions}, photos=${dPhotos}, strips=${dStrips}, userASessions=${dUserSessions}, uploads=${dFiles}}`;
    });

    // ─── T09: Preview vs Download Counter & Content-Type (BUG-02) ─────────────
    await runTest('T09', 'Preview vs Download Counter & Content-Type (BUG-02)', async () => {
      const prevRes = await fetch(`${BACKEND_URL}/api/photos/strips/${stripIdA}/download`, {
        headers: { Authorization: `Bearer ${jwtUserA}` },
      });
      const ct = prevRes.headers.get('content-type') || '';
      assert(prevRes.status === 200, `Expected preview 200, got ${prevRes.status}`);
      assert(ct.startsWith('image/png'), `Expected content-type image/png, got '${ct}'`);

      const countAfterPrev = parseInt(
        runPsql(`SELECT download_count FROM public.strips WHERE id = '${stripIdA}';`),
        10
      );
      assert(countAfterPrev === 0, `Expected download_count=0 after preview, got ${countAfterPrev}`);

      const dlRes = await fetch(`${BACKEND_URL}/api/photos/strips/${stripIdA}/download?download=1`, {
        headers: { Authorization: `Bearer ${jwtUserA}` },
      });
      assert(dlRes.status === 200, `Expected download 200, got ${dlRes.status}`);

      const countAfterDl = parseInt(
        runPsql(`SELECT download_count FROM public.strips WHERE id = '${stripIdA}';`),
        10
      );
      assert(countAfterDl === 1, `Expected download_count=1 after ?download=1, got ${countAfterDl}`);

      return `ct=${ct}, afterPreview=${countAfterPrev}, afterDownload=${countAfterDl}`;
    });

    // ─── T10: RBAC & Admin API (BUG-04, BUG-05, BUG-05b) ──────────────────────
    await runTest('T10', 'RBAC & Admin API (BUG-04, BUG-05, BUG-05b)', async () => {
      // Non-admin userA accessing /api/admin/stats -> 403
      const userAdminAttempt = await fetch(`${BACKEND_URL}/api/admin/stats`, {
        headers: { Authorization: `Bearer ${jwtUserA}` },
      });
      assert(userAdminAttempt.status === 403, `Expected 403 for non-admin, got ${userAdminAttempt.status}`);

      // Promote userAdmin via postgres public.set_user_role
      runPsql(`SELECT public.set_user_role('${emailAdmin}', 'admin');`);

      // Re-login userAdmin
      const adminLoginRes = await fetch(`${KONG_URL}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: { apikey: ANON_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailAdmin, password }),
      });
      const adminLoginJson = await adminLoginRes.json();
      assert(adminLoginRes.status === 200 && adminLoginJson.access_token, 'Admin login failed');
      jwtAdmin = adminLoginJson.access_token;

      const adminClaims = decodeJwtPayload(jwtAdmin);
      assert(adminClaims.user_role === 'admin', `Expected admin JWT user_role='admin', got '${adminClaims.user_role}'`);

      // Invalid UUID on admin sessions
      const badUuidRes = await fetch(`${BACKEND_URL}/api/admin/sessions/not-a-uuid`, {
        headers: { Authorization: `Bearer ${jwtAdmin}` },
      });
      const badUuidJson = await badUuidRes.json();
      assert(badUuidRes.status === 400 && badUuidJson.error === 'INVALID_UUID', 'Expected 400 INVALID_UUID on admin sessions');

      // Self-demotion check (BUG-04)
      const selfDemoteRes = await fetch(`${BACKEND_URL}/api/admin/users/${userAdminId}/role`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${jwtAdmin}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: 'user' }),
      });
      const selfDemoteJson = await selfDemoteRes.json();
      assert(
        selfDemoteRes.status === 400 && selfDemoteJson.error === 'SELF_ROLE_CHANGE_FORBIDDEN',
        `Expected 400 SELF_ROLE_CHANGE_FORBIDDEN, got ${selfDemoteRes.status}`
      );

      // Admin stats total_photos check (BUG-05b)
      // Matches backend/src/routes/admin.js: photos.filter((p) => p.photo_type !== 'strip')
      // In SQL, `photo_type IS DISTINCT FROM 'strip'` treats NULL as not equal to 'strip', identical to JS `p.photo_type !== 'strip'`.
      const statsRes = await fetch(`${BACKEND_URL}/api/admin/stats`, {
        headers: { Authorization: `Bearer ${jwtAdmin}` },
      });
      const statsJson = await statsRes.json();
      assert(statsRes.status === 200, `Expected /api/admin/stats 200, got ${statsRes.status}`);

      const expectedNonStripPhotos = parseInt(
        runPsql(`SELECT count(*) FROM public.photos WHERE photo_type IS DISTINCT FROM 'strip';`),
        10
      );
      assert(
        statsJson?.data?.total_photos === expectedNonStripPhotos,
        `Expected total_photos=${expectedNonStripPhotos} (WHERE photo_type IS DISTINCT FROM 'strip'), got ${statsJson?.data?.total_photos}`
      );

      // Admin session detail check (BUG-05 & BUG-05b)
      const detRes = await fetch(`${BACKEND_URL}/api/admin/sessions/${sessionIdA}`, {
        headers: { Authorization: `Bearer ${jwtAdmin}` },
      });
      const detJson = await detRes.json();
      assert(detRes.status === 200, `Expected /api/admin/sessions/:id 200, got ${detRes.status}`);
      const stripBytes = detJson?.data?.strip?.file_size_bytes;
      const stripInPhotosCount = (detJson?.data?.photos || []).filter((p) => p.photo_type === 'strip').length;
      assert(typeof stripBytes === 'number' && stripBytes > 0, `Expected strip.file_size_bytes > 0, got ${stripBytes}`);
      assert(stripInPhotosCount === 0, `Expected 0 strip items in photos array, got ${stripInPhotosCount}`);

      return `nonAdmin=403, selfDemote=400, total_photos=${statsJson.data.total_photos}===${expectedNonStripPhotos} (SQL: WHERE photo_type IS DISTINCT FROM 'strip'), stripBytes=${stripBytes}, stripInPhotos=${stripInPhotosCount}`;
    });

    // ─── T11: Delete Session + Disk Cleanup ───────────────────────────────────
    await runTest('T11', 'Delete Session + Disk Cleanup', async () => {
      const delRes = await fetch(`${BACKEND_URL}/api/photos/sessions/${sessionIdA}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${jwtUserA}` },
      });
      assert(delRes.status === 200, `Expected DELETE session 200, got ${delRes.status}`);
      createdSessions.length = 0; // Marked deleted

      const getAfterDel = await fetch(`${BACKEND_URL}/api/photos/sessions/${sessionIdA}`, {
        headers: { Authorization: `Bearer ${jwtUserA}` },
      });
      assert(getAfterDel.status === 404, `Expected GET deleted session 404, got ${getAfterDel.status}`);

      const uploadsNow = getUploadsFileCount();
      assert(
        uploadsNow === uploadsBaselineBeforeT05,
        `Expected uploads file count to return to ${uploadsBaselineBeforeT05}, got ${uploadsNow}`
      );

      return `delete=${delRes.status}, getAfter=${getAfterDel.status}, uploadsFiles=${uploadsNow}`;
    });

    // ─── T12: Security Headers & CORS (CFG-01) ────────────────────────────────
    await runTest('T12', 'Security Headers & CORS Policy (CFG-01)', async () => {
      const hRes = await fetch(`${BACKEND_URL}/health`, {
        headers: { Origin: 'https://evil.example' },
      });
      const nosniff = hRes.headers.get('x-content-type-options');
      const xfo = hRes.headers.get('x-frame-options');
      const refPol = hRes.headers.get('referrer-policy');
      const poweredBy = hRes.headers.get('x-powered-by');
      const evilAcao = hRes.headers.get('access-control-allow-origin');

      assert(nosniff === 'nosniff', `Expected x-content-type-options=nosniff, got ${nosniff}`);
      assert(xfo === 'DENY', `Expected x-frame-options=DENY, got ${xfo}`);
      assert(refPol === 'no-referrer', `Expected referrer-policy=no-referrer, got ${refPol}`);
      assert(poweredBy === null, `Expected x-powered-by=null, got ${poweredBy}`);
      assert(
        evilAcao !== '*' && evilAcao !== 'https://evil.example',
        `Expected evil origin ACAO to be null/rejected, got '${evilAcao}'`
      );

      return `nosniff=${nosniff}, xfo=${xfo}, poweredBy=${poweredBy}, evilACAO=${evilAcao}`;
    });
  } catch (err) {
    testSuiteError = err;
  } finally {
    console.log('--- Running Mandatory E2E Cleanup ---');
    try {
      // 1. Delete any remaining test sessions via API
      for (const s of createdSessions) {
        try {
          await fetch(`${BACKEND_URL}/api/photos/sessions/${s.id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${s.token}` },
          });
        } catch (_e) {
          // Ignore individual session delete error during fallback cleanup
        }
      }

      // 2. Delete all created test users via GoTrue Admin API
      for (const uid of createdUserIds) {
        const delRes = await fetch(`${KONG_URL}/auth/v1/admin/users/${uid}`, {
          method: 'DELETE',
          headers: {
            apikey: SERVICE_ROLE_KEY,
            Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
          },
        });
        if (!delRes.ok && delRes.status !== 404) {
          throw new Error(`Failed to delete test user ${uid}: HTTP ${delRes.status}`);
        }
      }

      // 3. Verify 0 leftover e2e_p2_* accounts in auth.users
      const leftoverCount = parseInt(
        runPsql(`SELECT count(*) FROM auth.users WHERE email LIKE 'e2e_p2_%';`),
        10
      );
      assert(leftoverCount === 0, `Leftover e2e_p2_* users in auth.users: ${leftoverCount}`);

      cleanupPassed = true;
      console.log(`[PASS] Cleanup — 0 leftover e2e_p2_* users (deleted ${createdUserIds.length} test users)`);
    } catch (cleanupErr) {
      cleanupPassed = false;
      console.error(`[FAIL] Cleanup — ${cleanupErr.message}`);
    }
  }

  const passedCount = results.filter((r) => r.passed).length;
  console.log(`\n=== E2E SUMMARY: ${passedCount}/12 tests passed | Cleanup: ${cleanupPassed ? 'PASS' : 'FAIL'} ===`);

  if (testSuiteError || passedCount !== 12 || !cleanupPassed) {
    process.exit(1);
  }
  process.exit(0);
}

main();
