/* test-dishes.js — the dish and rating rules in api/_lib/core.js, run against a
   throwaway folder (never .local-data):  node scripts/test-dishes.js */

'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'swo-test-'));
process.env.LOCAL_DATA_DIR = dir;
delete process.env.COSMOS_CONNECTION;
const core = require('../api/_lib/core');

(async () => {
  const A = 'client-aaaaaaaa', B = 'client-bbbbbbbb', V = 'church-inn';
  const add = (dish, client = A, venueId = V, code) => core.handleDishAdd({ venueId, client, dish }, code);
  const pie = { name: 'Steak & ale pie', types: ['pie', 'steak'], price: '£14' };
  const get = async () => (await core.handleVenuesList()).body;

  let r = await add(pie);
  assert.equal(r.status, 200);
  const id = r.body.dish.id;
  assert.ok(id.startsWith('church-inn~c-steak-and-ale-pie-'));
  assert.equal((await add({ ...pie, name: 'Steak and Ale Pie' }, B)).status, 409, 'same dish twice');
  assert.equal((await add({ name: 'x', types: ['pie'] })).status, 400, 'name too short');
  assert.equal((await add({ name: 'Mystery', types: ['nonsense'] })).status, 400, 'unknown type');
  assert.equal((await add(pie, 'short')).status, 400, 'no client id');
  assert.equal((await add(pie, A, '../x')).status, 400, 'odd venue id');

  // ratings: one per browser per dish, kept apart from the venue's own
  const rate = (stars, client, extra = { dishId: id }) => core.handleRate({ venueId: V, client, stars, ...extra });
  await rate(5, A); await rate(2, A); await rate(4, B); await rate(1, A, {});
  let v = await get();
  assert.deepEqual(v.dishRatings[id], { avg: 3, count: 2 }, 're-rating replaces the vote');
  assert.deepEqual(v.ratings[V], { avg: 1, count: 1 }, 'venue rating is separate');
  assert.equal((await rate(5, A, { dishId: 'other-pub~pie' })).status, 400, 'dish must belong to the venue');
  assert.equal((await rate(5, A, { dishId: V + '~a/b' })).status, 400, 'ids the database would refuse');
  assert.equal((await rate(9, A)).status, 400);

  // removing: the author, or the admin, nobody else
  const del = (client, code) => core.handleDishDelete({ venueId: V, id, client }, code);
  assert.equal((await del(B)).status, 403);
  assert.equal((await del(A)).status, 200);
  assert.equal((await get()).dishes.length, 0);
  assert.equal((await del(A)).status, 404);

  // a verified venue is locked to its code
  await core.handleClaim({ id: V }, 'dev-admin');
  assert.equal((await add(pie)).status, 401);
  assert.equal((await add(pie, A, V, core.venueCode(V))).status, 200);
  // ids go into the page's HTML: nothing but letters, digits and hyphens gets in
  const bad = '"><img src=x onerror=alert(1)>', ev = { title: 'Quiz', category: 'quiz', time: '20:00', start: '2027-01-08' };
  const post = (venueId, event) => core.handleEventUpsert({ venueId, client: A, event });
  const good = await post('some-pub', ev);
  assert.equal(good.status, 200, 'an ordinary listing still goes in');
  assert.equal((await post('some-pub', { ...ev, id: (good.body || good.jsonBody || {}).event?.id })).status, 200, 'and can be edited');
  assert.equal((await post('some-pub', { ...ev, id: 'some-pub-' + bad })).status, 400, 'script in a listing id');
  assert.equal((await post('some-pub' + bad, ev)).status, 400, 'script in a venue id');
  assert.equal((await core.handleRate({ venueId: '__proto__', client: A, stars: 3 })).status, 400);
  assert.equal((await core.handleRate({ venueId: 'some-pub', eventId: '__proto__', client: A, stars: 3 })).status, 400);
  console.log('dishes: all checks passed');
})().catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => fs.rmSync(dir, { recursive: true, force: true }));
