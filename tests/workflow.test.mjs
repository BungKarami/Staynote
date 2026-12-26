import { test } from 'node:test';
import assert from 'node:assert/strict';
import seed from '../demo/guests.json' with { type: 'json' };
import { freshDemo, addNote, routeFor, readDemo, changeStatus, editDraft, messageFor, saveReply } from '../app/model.mjs';
import { decision } from '../app/rules.mjs';
import { html } from '../app/ui.mjs';

test('Draft and one offer follow only the selected note through a save and reopen', () => {
  const state = freshDemo(seed);
  const [ellie, ben, mia, sam] = state.notes;
  const alex = addNote(state, { ...seed.exampleSubmission, invite: true });
  assert.equal(messageFor(seed, ellie).offer, 'none');
  assert.ok(editDraft(seed, ellie, { body: '  My own words.  ' }));
  assert.ok(editDraft(seed, ellie, { offer: 'coffee' }));
  assert.ok(editDraft(seed, ellie, { offer: 'quarter' }));
  assert.equal(editDraft(seed, ellie, { offer: 'fake' }), false);
  for (const note of [sam, alex]) {
    assert.equal(editDraft(seed, note, { offer: 'coffee' }), false);
    const message = messageFor(seed, note);
    assert.equal(message.offer, 'none');
    assert.doesNotMatch(message.body, /My own words/);
  }
  assert.deepEqual(messageFor(seed, ellie), { body: '  My own words.  ', offer: 'quarter' });
  assert.ok(saveReply(seed, ellie));
  assert.equal(ellie.status, 'reviewed');
  assert.equal(saveReply(seed, ellie), false);
  assert.equal(editDraft(seed, ellie, { body: 'Oops' }), false);
  for (const n of [ben, mia, sam, alex]) assert.equal(n.status, 'open');
  const saved = readDemo(seed, JSON.stringify(state)).notes.find(note => note.id === ellie.id);
  assert.equal(saved.saved.body, 'My own words.');
  assert.ok(changeStatus(saved, 'reopen'));
  assert.deepEqual(messageFor(seed, saved), { body: 'My own words.', offer: 'quarter' });
  assert.ok(editDraft(seed, saved, { offer: 'none' }));
  assert.equal(saved.saved.offer, 'quarter');
});

test('Blocked guests cannot navigate to, edit, preview or save a reply', () => {
  const state = freshDemo(seed);
  const [, ben, mia] = state.notes;
  const anonymous = addNote(state, seed.exampleSubmission);
  for (const [note, ref] of [[ben, 2], [mia, 3], [anonymous, anonymous.id]]) {
    assert.equal(messageFor(seed, note), null);
    assert.equal(editDraft(seed, note, { body: 'An invitation' }), false);
    assert.equal(saveReply(seed, note), false);
    for (const path of ['reply', 'preview', 'enquiry']) {
      const route = routeFor(seed, state, '#' + path + '/' + ref);
      assert.equal(route.view, 'list');
      assert.equal(route.note, note);
    }
  }
  assert.equal(changeStatus(mia, 'follow-up'), false);
  assert.ok(changeStatus(ben, 'follow-up'));
  assert.equal(ben.followUp, true);
  assert.ok(changeStatus(ben, 'review'));
  assert.ok(changeStatus(ben, 'reopen'));
  assert.equal(ben.followUp, true);
});

test('Empty messages, stale URLs and manual flags are guarded even after refresh', () => {
  const state = freshDemo(seed);
  const ellie = state.notes[0];
  assert.ok(editDraft(seed, ellie, { body: '   ' }));
  assert.equal(saveReply(seed, ellie), false);
  assert.equal(routeFor(seed, state, '#preview/1').view, 'list');
  assert.equal(routeFor(seed, state, '#reply/1').view, 'reply');
  assert.ok(editDraft(seed, ellie, { body: 'Check dates', offer: 'coffee' }));
  changeStatus(ellie, 'flag');
  assert.equal(decision(ellie), 'service');
  assert.equal(saveReply(seed, ellie), false);
  const flagged = readDemo(seed, JSON.stringify(state));
  assert.equal(routeFor(seed, flagged, '#reply/1').view, 'list');
  assert.equal(messageFor(seed, flagged.notes[0]), null);
  changeStatus(ellie, 'flag');
  assert.equal(messageFor(seed, ellie).body, 'Check dates');
  const note = addNote(state, { ...seed.exampleSubmission, invite: true });
  const path = '#reply/' + note.id;
  assert.equal(routeFor(seed, state, path).view, 'reply');
  assert.equal(routeFor(seed, freshDemo(seed), path).view, 'list');
});

test('Markup is text inside quotes, attribute values and textareas', () => {
  const data = '"><b>Thanks</b></textarea> &';
  assert.equal(String(html`<p>${data}</p>`), '<p>&quot;&gt;&lt;b&gt;Thanks&lt;/b&gt;&lt;/textarea&gt; &amp;</p>');
});

test('Invalid saved offers, injected drafts and incomplete records trigger recovery', () => {
  for (const mutate of [
    ([ellie]) => ellie.saved = { body: '', offer: 'coffee' },
    ([,,, sam]) => sam.draft = { body: 'Hello', offer: 'quarter' },
    ([,, mia]) => mia.draft = { body: 'Hello', offer: 'none' },
    ([ben]) => ben.flagged = 'yes',
    notes => notes.pop()
  ]) {
    const state = freshDemo(seed);
    mutate(state.notes);
    assert.throws(() => readDemo(seed, JSON.stringify(state)));
  }
});

test('A written opt-out with a fault never shows permission or retains contact details', () => {
  const state = freshDemo(seed);
  const input = { ...seed.exampleSubmission, text: 'No emails please. The heater broke.', invite: true };
  const note = addNote(state, input);
  assert.equal(note.invite, false);
  assert.equal(note.email, null);
  assert.equal(note.name, 'Guest note');
  assert.equal(decision(note), 'service');
  assert.equal(saveReply(seed, note), false);
});
