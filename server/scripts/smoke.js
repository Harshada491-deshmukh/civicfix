/**
 * End-to-end verification against a RUNNING CivicFix server.
 *   npm run verify                       -> tests http://localhost:5000
 *   BASE_URL=https://your.app npm run verify
 * Needs OFFICER_INVITE_CODE in env (or server/.env) to test the officer flow.
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const BASE = (process.env.BASE_URL || 'http://localhost:5000').replace(/\/$/, '');
const INVITE = process.env.OFFICER_INVITE_CODE;
const results = [];
const run = Date.now();

const call = async (path, { method = 'GET', token, json, form } = {}) => {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json) headers['Content-Type'] = 'application/json';
  const res = await fetch(BASE + path, { method, headers, body: json ? JSON.stringify(json) : form });
  let body = null;
  try { body = await res.json(); } catch { /* non-json */ }
  return { status: res.status, body };
};
const check = async (name, fn) => {
  try { const detail = await fn(); results.push([true, name, detail || '']); }
  catch (e) { results.push([false, name, e.message]); }
};
const eq = (a, b, m) => { if (a !== b) throw new Error(`${m || 'expected'} ${b}, got ${a}`); };

(async () => {
  let citizen, officer, complaintId, health;
  await check('Health: API up, database connected', async () => {
    const r = await call('/api/health'); eq(r.status, 200, 'status'); eq(r.body.db, 'connected', 'db'); health = r.body;
    return `storage=${r.body.storage}`;
  });
  await check('Public stats endpoint returns real aggregates', async () => {
    const r = await call('/api/stats'); eq(r.status, 200, 'status');
    if (typeof r.body.total !== 'number') throw new Error('total missing');
    return `${r.body.total} complaints in DB`;
  });
  await check('Citizen registration', async () => {
    const r = await call('/api/auth/register', { method: 'POST', json: { name: 'Smoke Citizen', email: `citizen+${run}@test.dev`, password: 'Passw0rd!x' } });
    eq(r.status, 201, 'status'); eq(r.body.user.role, 'citizen', 'role'); citizen = r.body;
  });
  await check('Duplicate email rejected (409)', async () => {
    const r = await call('/api/auth/register', { method: 'POST', json: { name: 'Dup', email: `citizen+${run}@test.dev`, password: 'Passw0rd!x' } });
    eq(r.status, 409, 'status');
  });
  await check('Login with wrong password rejected (401)', async () => {
    eq((await call('/api/auth/login', { method: 'POST', json: { email: `citizen+${run}@test.dev`, password: 'nope-nope' } })).status, 401, 'status');
  });
  await check('Login + /me returns the same user', async () => {
    const l = await call('/api/auth/login', { method: 'POST', json: { email: `citizen+${run}@test.dev`, password: 'Passw0rd!x' } });
    eq(l.status, 200, 'login'); const me = await call('/api/auth/me', { token: l.body.token });
    eq(me.body.user.email, `citizen+${run}@test.dev`, 'email');
    if (me.body.user.password) throw new Error('password hash leaked');
  });
  await check('Officer invite code: wrong code rejected', async () => {
    eq((await call('/api/auth/register', { method: 'POST', json: { name: 'Bad Officer', email: `bad+${run}@test.dev`, password: 'Passw0rd!x', inviteCode: 'wrong-code-xyz' } })).status, 403, 'status');
  });
  if (INVITE) {
    await check('Officer registration with valid invite code', async () => {
      const r = await call('/api/auth/register', { method: 'POST', json: { name: 'Smoke Officer', email: `officer+${run}@test.dev`, password: 'Passw0rd!x', inviteCode: INVITE } });
      eq(r.status, 201, 'status'); eq(r.body.user.role, 'officer', 'role'); officer = r.body;
    });
  }
  await check('Unauthenticated complaint creation blocked (401)', async () => {
    eq((await call('/api/complaints', { method: 'POST', form: new FormData() })).status, 401, 'status');
  });
  await check('Complaint without photo rejected (400)', async () => {
    const f = new FormData(); f.set('title', 'Big pothole here'); f.set('description', 'Deep pothole near the junction'); f.set('category', 'Pothole'); f.set('lat', '19.07'); f.set('lng', '72.87');
    eq((await call('/api/complaints', { method: 'POST', token: citizen.token, form: f })).status, 400, 'status');
  });
  if (health?.storage === 'cloudinary') {
    await check('Complaint with photo uploads to Cloudinary and saves', async () => {
      const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
      const f = new FormData(); f.set('title', 'Smoke test pothole'); f.set('description', 'Automated verification complaint'); f.set('category', 'Pothole');
      f.set('lat', '19.0760'); f.set('lng', '72.8777'); f.set('address', 'Verification street'); f.set('photo', new Blob([png], { type: 'image/png' }), 'dot.png');
      const r = await call('/api/complaints', { method: 'POST', token: citizen.token, form: f });
      eq(r.status, 201, 'status'); eq(r.body.status, 'Pending', 'initial status');
      if (!/^https:\/\/res\.cloudinary\.com\//.test(r.body.photo.url)) throw new Error('photo is not a Cloudinary URL');
      complaintId = r.body._id; return r.body.photo.url;
    });
    await check('Complaint appears in public list and my list', async () => {
      const a = await call('/api/complaints?limit=500'); if (!a.body.items.some((c) => c._id === complaintId)) throw new Error('missing from public list');
      const b = await call('/api/complaints?mine=true', { token: citizen.token }); eq(b.body.total >= 1, true, 'mine');
    });
    await check('Citizen cannot change status (403)', async () => {
      eq((await call(`/api/complaints/${complaintId}/status`, { method: 'PATCH', token: citizen.token, json: { status: 'Resolved' } })).status, 403, 'status');
    });
    if (officer) {
      await check('Officer moves complaint Pending → In Progress → Resolved with history', async () => {
        let r = await call(`/api/complaints/${complaintId}/status`, { method: 'PATCH', token: officer.token, json: { status: 'In Progress', note: 'Crew assigned' } });
        eq(r.status, 200, 'step1'); eq(r.body.status, 'In Progress', 'status1');
        r = await call(`/api/complaints/${complaintId}/status`, { method: 'PATCH', token: officer.token, json: { status: 'Resolved', note: 'Repaired' } });
        eq(r.status, 200, 'step2'); eq(r.body.history.length, 3, 'history length'); if (!r.body.resolvedAt) throw new Error('resolvedAt not set');
        const d = await call(`/api/complaints/${complaintId}`); eq(d.body.status, 'Resolved', 'public view');
      });
      await check('Search by title and by ticket code', async () => {
        const q1 = await call('/api/complaints?q=smoke%20test'); eq(q1.body.items.some((c) => c._id === complaintId), true, 'title search');
        const ticket = 'CF-' + complaintId.slice(-6).toUpperCase();
        const q2 = await call(`/api/complaints?q=${ticket}`); eq(q2.body.items.some((c) => c._id === complaintId), true, 'ticket search');
      });
    }
  } else {
    results.push([null, 'Photo upload tests', 'skipped – Cloudinary is not configured on the server']);
  }
  if (!officer) results.push([null, 'Officer tests', 'skipped – set OFFICER_INVITE_CODE in env to run']);

  console.log(`\nCivicFix verification → ${BASE}\n`);
  for (const [ok, name, detail] of results) console.log(`${ok === null ? '– SKIP' : ok ? '✔ PASS' : '✖ FAIL'}  ${name}${detail ? '  (' + detail + ')' : ''}`);
  const failed = results.filter((r) => r[0] === false).length;
  console.log(`\n${results.filter((r) => r[0]).length} passed, ${failed} failed, ${results.filter((r) => r[0] === null).length} skipped\n`);
  process.exit(failed ? 1 : 0);
})();
