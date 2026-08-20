/**
 * SFSD Backend Smoke Test — Read + Write
 * ----------------------------------------
 * Logs in as each role, tests read (GET) endpoints, then tests write
 * (POST/PUT) endpoints.
 *
 * IMPORTANT — read before running:
 * Some write tests create real, permanent data (a new application, a new
 * fee category, a notification sent to real users). Those are OFF by
 * default (RUN_DATA_CREATING_TESTS = false) so you don't pollute your
 * database every time you run this. Safe round-trip tests (update a
 * profile back to its own values) always run.
 *
 * Setup:
 *   1. Fill in BASE_URL and CREDENTIALS below.
 *   2. Run with:  node sfsd-smoke-test.mjs
 *      (requires Node 18+ for built-in fetch)
 */

const BASE_URL = 'http://localhost:5000/api';

const CREDENTIALS = {
  admin:   { email: 'admin@sfsd.co.ke',    password: 'Admin@1234' },
  student: { email: 'student1@sfsd.co.ke', password: 'Student@123' },
  donor:   { email: 'donor1@sfsd.co.ke',   password: 'Donor@123' },
};

// Set to true only when you're ready for tests that create real, permanent
// records (new application, new fee category, broadcast notification).
const RUN_DATA_CREATING_TESTS = false;

// ---- READ endpoints (unchanged from before) ----
const READ_ENDPOINTS = {
  admin: [
    { path: '/admin/dashboard' },
    { path: '/admin/users?is_active=0' },
    { path: '/admin/fee-categories' },
    { path: '/admin/audit-logs' },
    { path: '/admin/reports/export', expectJson: false },
    { path: '/sponsorships/suggested-matches' },
    { path: '/sponsorships' },
    { path: '/students' },
    { path: '/donors' },
  ],
  student: [
    { path: '/students/me' },
    { path: '/applications' },
    { path: '/sponsorships' },
  ],
  donor: [
    { path: '/donors/me' },
    { path: '/donors/me/students' },
    { path: '/sponsorships' },
  ],
};

async function login(role) {
  const { email, password } = CREDENTIALS[role];
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.data?.token) {
    throw new Error(`Login failed for ${role}: ${data?.message || res.status}`);
  }
  return data.data.token;
}

async function call(token, path, { method = 'GET', body, expectJson = true } = {}) {
  const start = Date.now();
  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    const ms = Date.now() - start;
    const text = await res.text();
    let parsed = null;
    let note = '';
    let ok = res.ok;

    if (!res.ok) {
      try { parsed = JSON.parse(text); note = parsed.message || text; }
      catch { note = text; }
    } else if (expectJson) {
      try { parsed = JSON.parse(text); }
      catch { ok = false; note = 'Response was not valid JSON'; }
    }

    return { path, method, status: res.status, ok, ms, note, data: parsed };
  } catch (err) {
    return { path, method, status: 'ERR', ok: false, ms: Date.now() - start, note: err.message, data: null };
  }
}

function report(result) {
  const icon = result.ok ? '✅' : '❌';
  console.log(`${icon} ${result.method.padEnd(6)} ${result.path}  [${result.status}]  ${result.ms}ms  ${result.note || ''}`);
}

async function runReads(role, token) {
  console.log(`\n--- ${role.toUpperCase()} reads ---`);
  for (const ep of READ_ENDPOINTS[role] || []) {
    report(await call(token, ep.path, { expectJson: ep.expectJson }));
  }
}

// ---- SAFE write tests: round-trip updates that restore original values ----

async function testAdminWrites(token) {
  console.log(`\n--- ADMIN writes (safe round-trip) ---`);

  // Toggle a fee category's is_active off then back on (round-trip)
  const catsRes = await call(token, '/admin/fee-categories');
  const firstCat = catsRes.data?.data?.[0];
  if (firstCat) {
    const original = firstCat.is_active;
    const off = await call(token, `/admin/fee-categories/${firstCat.id}`, {
      method: 'PUT', body: { is_active: original ? 0 : 1 },
    });
    report(off);
    const restore = await call(token, `/admin/fee-categories/${firstCat.id}`, {
      method: 'PUT', body: { is_active: original },
    });
    report(restore);
  } else {
    console.log('⚠️  No fee categories found — skipping fee category round-trip test.');
  }

  if (RUN_DATA_CREATING_TESTS) {
    console.log('(data-creating admin tests not yet added — extend here if needed)');
  }
}

async function testStudentWrites(token) {
  console.log(`\n--- STUDENT writes (safe round-trip) ---`);

  const meRes = await call(token, '/students/me');
  const me = meRes.data?.data;
  if (me) {
    const originalPhone = me.phone;
    const update = await call(token, '/students/me', {
      method: 'PUT', body: { phone: originalPhone || '0700000000' },
    });
    report(update);
  } else {
    console.log('⚠️  Could not load student profile — skipping profile round-trip test.');
  }

  if (RUN_DATA_CREATING_TESTS) {
    console.log('Creating a real test application (RUN_DATA_CREATING_TESTS = true)...');
    const create = await call(token, '/applications', {
      method: 'POST',
      body: {
        fee_category_id: 1, // adjust to a real fee_category_id in your DB
        title: 'Smoke test application — safe to delete',
        amount_requested: 1000,
        academic_year: '2025/2026',
        semester: 1,
        reason: 'Automated smoke test — please ignore/delete.',
      },
    });
    report(create);
  }
}

async function testDonorWrites(token) {
  console.log(`\n--- DONOR writes (safe round-trip) ---`);

  const meRes = await call(token, '/donors/me');
  const me = meRes.data?.data;
  if (me) {
    const originalBio = me.bio;
    const update = await call(token, '/donors/me', {
      method: 'PUT', body: { bio: originalBio || '' },
    });
    report(update);
  } else {
    console.log('⚠️  Could not load donor profile — skipping profile round-trip test.');
  }
}

async function runRole(role) {
  console.log(`\n=== ${role.toUpperCase()} ===`);
  let token;
  try {
    token = await login(role);
    console.log(`✅ Login OK`);
  } catch (err) {
    console.log(`❌ Login FAILED — skipping ${role}`);
    console.log(`   ${err.message}`);
    return;
  }

  await runReads(role, token);

  if (role === 'admin')   await testAdminWrites(token);
  if (role === 'student') await testStudentWrites(token);
  if (role === 'donor')   await testDonorWrites(token);
}

async function main() {
  console.log('SFSD Smoke Test (read + write)');
  console.log(`Base URL: ${BASE_URL}`);
  console.log(`Data-creating tests: ${RUN_DATA_CREATING_TESTS ? 'ON' : 'OFF'}`);
  for (const role of Object.keys(CREDENTIALS)) {
    await runRole(role);
  }
  console.log('\nDone. Review any ❌ or ⚠️ lines above.');
}

main();
