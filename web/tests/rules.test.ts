import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  activePair,
  allowedTransition,
  blankDog,
  canPair,
  eligible,
  months,
  publicationIssue,
  reconcile,
  visible,
} from '../src/app/core/models.ts';
import type { State, Owner, Dog } from '../src/app/core/models.ts';

function setup(): State {
  const owners: Owner[] = ['a', 'b'].map((id) => ({
    id,
    email: id + '@example.test',
    name: id,
    blocked: [],
    city: 'Ibadan',
    verified: true,
  }));
  const dogs: Dog[] = owners.map((o, i) => ({
    ...blankDog(o),
    id: 'dog' + i,
    name: 'Test',
    sex: i ? 'Male' : 'Female',
    breed: 'Mixed',
    mature: true,
    accurate: true,
    birth: '2020-03-01',
    availability: 'Open to enquiries',
    photos: ['test.webp'],
    status: 'Published',
  }));
  return {
    owners,
    dogs,
    session: 'a',
    reports: [],
    activity: [],
    connections: [
      { id: 'c', source: 'dog0', target: 'dog1', status: 'Pending', intro: '', messages: [] },
    ],
  };
}
test('publishing requires basic details, a photo, accuracy and a verified email', () => {
  const {
    dogs: [d],
    owners: [o],
  } = setup();
  assert.equal(publicationIssue(d, o), '');
  for (const patch of [
    { name: ' ' },
    { city: '' },
    { birth: '2039-02-01' },
    { photos: [] },
    { accurate: false },
  ])
    assert.ok(publicationIssue({ ...d, ...patch }, o));
  assert.ok(publicationIssue(d, { ...o, verified: false }));
});
test('maturity must be declared independently of age', () => {
  assert.equal(months('2022-04-06', new Date(2023, 9, 5)), 17);
  const d = setup().dogs[0];
  assert.ok(eligible(d));
  assert.ok(!eligible({ ...d, mature: false }));
  assert.ok(!eligible({ ...d, birth: new Date().toISOString().slice(0, 10) }));
});
test('discovery respects status and blocks in either direction', () => {
  const s = setup();
  const [a, b] = s.dogs;
  assert.ok(canPair(s, a, b));
  assert.ok(!canPair(s, a, { ...b, sex: a.sex }));
  assert.ok(!canPair(s, a, { ...b, availability: 'Paused' }));
  assert.ok(!visible(s, { ...b, status: 'Archived' }));
  assert.ok(!visible(s, { ...b, hidden: true }));
  s.owners[0].blocked.push('b');
  assert.ok(!canPair(s, a, b));
  assert.ok(!canPair(s, b, a));
});
test('a pair has one active request regardless of direction', () => {
  const { connections } = setup();
  assert.ok(activePair(connections, 'dog1', 'dog0'));
  connections[0].status = 'Closed';
  assert.ok(!activePair(connections, 'dog0', 'dog1'));
});
test('only recipients accept and only senders withdraw', () => {
  assert.ok(allowedTransition('Pending', 'Accepted', false));
  assert.ok(!allowedTransition('Pending', 'Accepted', true));
  assert.ok(!allowedTransition('Pending', 'Withdrawn', false));
  assert.ok(allowedTransition('Pending', 'Withdrawn', true));
  assert.ok(!allowedTransition('Closed', 'Accepted', true));
});
test('hiding invalidates requests but blocking also ends existing chats', () => {
  const s = setup();
  s.dogs[1].hidden = true;
  reconcile(s);
  assert.equal(s.connections[0].status, 'Cancelled');
  s.connections[0].status = 'Accepted';
  reconcile(s);
  assert.equal(s.connections[0].status, 'Accepted');
  s.owners[0].blocked.push('b');
  reconcile(s);
  assert.equal(s.connections[0].status, 'Closed');
});
