import { test } from 'node:test';
import assert from 'node:assert/strict';
import seed from '../demo/guests.json' with { type: 'json' };
import { freshDemo, addNote, readDemo, refFor, editDraft } from '../app/model.mjs';
import { countText, hasPermission, validEmail, validateGuest } from '../app/rules.mjs';
import { demoStore, storageKey, withDemoLock } from '../app/storage.mjs';

const alex = seed.exampleSubmission;
const mock = (data = new Map()) => () => ({
  get length() { return data.size; },
  key: index => [...data.keys()][index] ?? null,
  removeItem: key => data.delete(key),
  getItem: key => data.get(key) ?? null,
  setItem: (key, value) => data.set(key, value)
});

test('Trim, count characters and validate only optional demo contact', () => {
  assert.equal(countText('  ☀🌿  '), 2);
  assert.ok(validateGuest({ text: '  ' }).text);
  assert.ok(validateGuest({ text: 'a'.repeat(501) }).text);
  assert.deepEqual(validateGuest({ text: ' ' + 'a'.repeat(500) + ' ', invite: false }), {});
  assert.ok(validateGuest({ text: 'Thanks', invite: true }).name);
  assert.ok(validateGuest({ text: 'Thanks', invite: true }).email);
  for (const address of ['a@b.invalid', '@example.test', 'a..b@example.test', 'a@b@example.test',
    'me @example.test', 'a@EXAMPLE.TEST.bad', 'a@x.example.test']) {
    assert.equal(validEmail(address), false, address);
  }
  assert.ok(validEmail('guest+1@Example.Test'));
});

test('Unchecked contact is discarded, duplicate submission ID stays one note', () => {
  const state = freshDemo(seed);
  assert.equal(state.notes.length, 4);
  const id = crypto.randomUUID();
  const note = addNote(state, { ...alex, text: '  <b>Thanks</b>  ' }, id);
  addNote(state, alex, id);
  assert.equal(state.notes.length, 5);
  assert.deepEqual(note, { id, text: '<b>Thanks</b>', name: 'Guest note', email: null,
    invite: false, visit: 'unknown', channel: 'unknown', status: 'open' });
  assert.equal(hasPermission(note), false);
  assert.throws(() => addNote(state, { ...alex, invite: true, email: 'x' }));
  assert.equal(hasPermission({ ...alex, invite: true, email: null }), false);
  const invited = addNote(state, { ...alex, invite: true });
  assert.ok(hasPermission(invited));
  assert.equal(invited.channel, 'unknown');
  assert.equal(refFor(seed, seed.notes[0]), '1');
  assert.equal(refFor(seed, invited), invited.id);
  assert.deepEqual(readDemo(seed, JSON.stringify(state)), state);
  assert.equal(seed.notes.length, 4);
});

test('Two stores sync notes and resets, preserving unrelated browser keys', () => {
  const data = new Map([['unrelated', 'keep']]);
  const owner = demoStore(seed, mock(data));
  const guest = demoStore(seed, mock(data));
  assert.equal(guest.state.epoch, owner.state.epoch);
  const note = addNote(guest.state, alex);
  guest.write(note);
  assert.ok(owner.sync());
  assert.deepEqual(owner.state.notes[0], note);
  const old = guest.state.epoch;
  owner.reset();
  guest.sync();
  assert.notEqual(guest.state.epoch, old);
  assert.deepEqual(guest.state.notes, seed.notes);
  assert.equal(data.get('unrelated'), 'keep');
});

test('Denied reads or writes leave usable in-memory samples', () => {
  const denied = () => { throw Error('Storage unavailable'); };
  for (const access of [denied, () => ({ getItem: () => null, setItem: denied })]) {
    const store = demoStore(seed, access);
    assert.equal(store.mode, 'temporary');
    store.write(addNote(store.state, alex));
    assert.equal(store.state.notes.length, 5);
    store.reset();
    assert.deepEqual(store.state.notes, seed.notes);
  }
});

test('Invalid stored data is not silently overwritten and has a reset path', () => {
  const broken = freshDemo(seed);
  broken.notes[2].invite = true;
  for (const value of ['{', '{}', 'null', JSON.stringify(broken)]) {
    const data = new Map([[storageKey, value]]);
    const store = demoStore(seed, mock(data));
    assert.equal(store.mode, 'invalid');
    store.reset(true);
    assert.equal(data.get(storageKey), value);
    store.reset();
    assert.deepEqual(demoStore(seed, mock(data)).state.notes, seed.notes);
  }
});

test('Denied lock access allows one action, errors inside an action are never replayed', async () => {
  let count = 0;
  const blocked = { get locks() { throw Error('Access denied'); } };
  const unavailable = { locks: { request: async () => { throw Error('Cannot lock'); } } };
  const available = { locks: { request: (key, run) => {
    assert.equal(key, storageKey);
    return run();
  } } };
  for (const browser of [blocked, unavailable, {}, available]) {
    const before = count;
    await withDemoLock(() => { count++; }, browser);
    assert.equal(count, before + 1);
  }
  await assert.rejects(withDemoLock(() => {
    count++;
    throw Error('An action failed');
  }, available), /An action failed/);
  assert.equal(count, 5);
});

test('Independent writes from two old snapshots survive in either order', () => {
  for (const ownerFirst of [false, true]) {
    const data = new Map([['another-app', 'keep']]);
    const access = mock(data);
    const owner = demoStore(seed, access);
    const guest = demoStore(seed, access);
    const ellie = owner.state.notes[0];
    const fifth = addNote(guest.state, { ...alex, invite: true });
    editDraft(seed, ellie, { body: 'Keep this draft.' });
    const actions = [() => owner.write(ellie), () => guest.write(fifth)];
    if (!ownerFirst) actions.reverse();
    actions.forEach(run => run());
    const actual = demoStore(seed, access);
    assert.equal(actual.state.notes.length, 5);
    assert.deepEqual(actual.state.notes[0], fifth);
    assert.equal(actual.state.notes[1].draft.body, 'Keep this draft.');
    actual.reset();
    assert.deepEqual([...data.keys()].sort(), ['another-app', storageKey].sort());
    assert.equal(data.get('another-app'), 'keep');
  }
});

test('Delayed work from the old session cannot restore reset records', () => {
  const data = new Map();
  const access = mock(data);
  const old = demoStore(seed, access);
  const other = demoStore(seed, access);
  const previous = addNote(old.state, alex);
  other.reset();
  old.write(previous);
  old.sync();
  assert.equal(old.state.epoch, other.state.epoch);
  assert.deepEqual(demoStore(seed, access).state.notes, seed.notes);
  assert.deepEqual([...data.keys()], [storageKey]);
});

test('Unreadable individual records need recovery and reset clears only this demo', () => {
  const data = new Map([['other', 'preserve']]);
  const access = mock(data);
  const store = demoStore(seed, access);
  const note = addNote(store.state, { ...alex, invite: true });
  store.write(note);
  const record = [...data.keys()].find(key => key.endsWith(note.id));
  assert.ok(record);
  data.set(record, '{');
  const recovery = demoStore(seed, access);
  assert.equal(recovery.mode, 'invalid');
  recovery.reset(true);
  assert.equal(data.get(record), '{');
  recovery.reset();
  assert.deepEqual(demoStore(seed, access).state.notes, seed.notes);
  assert.equal(data.has(record), false);
  assert.equal(data.get('other'), 'preserve');
});
