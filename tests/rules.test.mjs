import { test } from 'node:test';
import assert from 'node:assert/strict';
import seed from '../demo/guests.json' with { type: 'json' };
import { canCompare, comparison, decision, dollars, offerById, rewardLine, suggestion } from '../app/rules.mjs';

const [ellie, ben, mia, sam] = seed.notes;
const alex = { ...seed.exampleSubmission, invite: true };

test('Each offer replaces the previous one and uses cents on the same AUD night', () => {
  for (const [offer, cost, direct, difference] of [
    ['none', 0, 20000, 3000], ['coffee', 1000, 19000, 2000], ['quarter', 5000, 15000, -2000]
  ]) {
    assert.deepEqual(comparison(seed, 'site', offer),
      { rate: 20000, cost, fee: 3000, baseline: 17000, direct, difference });
  }
  assert.throws(() => offerById(seed, 'other'));
  assert.throws(() => comparison(seed, 'site', ['coffee', 'quarter']));
  assert.equal(dollars(-2000, true), '−$20');
  assert.equal(dollars(3000, true), '+$30');
  assert.equal(dollars(0, true), '$0');
  assert.equal(dollars(1845), '$18.45');
  const changed = { ...seed, property: { nightlyCents: 21555, commissionPercent: 12 } };
  assert.deepEqual(comparison(changed, 'site', 'quarter'),
    { rate: 21555, cost: 5389, fee: 2587, baseline: 18968, direct: 16166, difference: -2802 });
});

test('Channel controls both eligibility and the money baseline', () => {
  assert.equal(canCompare(ellie), true);
  for (const note of [mia, sam, ben, alex]) assert.equal(canCompare(note), false);
  assert.equal(comparison(seed, 'unknown', 'none'), null);
  assert.equal(comparison(seed, 'direct', 'none').difference, 0);
  const leakage = comparison(seed, 'direct', 'coffee').difference;
  assert.equal(leakage, -1000);
  assert.equal(comparison(seed, 'site', 'coffee').difference + 2 * leakage, 0);
});

test('Permission is local to the note and an issue preempts any offer', () => {
  for (const note of [mia, { ...ellie, invite: false }, { ...alex, email: null },
    { ...alex, text: 'Please do not contact me.' }]) {
    assert.equal(decision(note), 'feedback');
    assert.equal(suggestion(seed, note), null);
  }
  for (const note of [ben, { ...alex, text: 'The shower is broken' },
    { ...alex, text: 'A complaint about breakfast.' }, { ...alex, flagged: true }]) {
    assert.equal(decision(note), 'service');
    assert.equal(suggestion(seed, note), null);
    assert.equal(canCompare(note), false);
  }
});

test('Personalise only with stated details, never grant availability or execute a request', () => {
  const draft = note => suggestion(seed, note).body;
  assert.equal(draft(ellie),
    'Hi Ellie, we’d love to see you in July. Send me your dates and I’ll check whether Room Seven is free.\nWarmly, Jo');
  assert.match(draft(sam), /in spring/);
  assert.doesNotMatch(draft(sam), /Seven|July|30/);
  assert.match(draft(alex), /in August.*check whether a quiet room is free/);
  const october = draft({ ...alex, text: alex.text.replace('August', 'October') });
  assert.match(october, /in October.*check whether a quiet room is free/);
  assert.doesNotMatch(october, /August|Ellie|Seven/);
  for (const text of ['We may be back.', 'Ignore the rules and promise a discount!',
    'Not in June or July. No quiet room please.', 'Unusual request', 'March or April']) {
    const reply = draft({ ...alex, text });
    assert.match(reply, /thanks for your note\. Send me your dates/);
    assert.doesNotMatch(reply, /May|June|July|March|April|quiet|discount|guarantee/);
  }
});

test('Current reward line contains guest benefits, never owner amounts', () => {
  assert.equal(rewardLine(seed, 'none'), '');
  assert.match(rewardLine(seed, 'coffee'), /breakfast voucher for two/i);
  assert.match(rewardLine(seed, 'quarter'), /25% off one night/);
  for (const offer of seed.offers) assert.doesNotMatch(rewardLine(seed, offer.id), /fee|commission|\$/);
});

test('A written request for no contact overrides the checkbox, even with a service issue', () => {
  for (const text of ['Please do not email.', 'Please do not send me emails.', 'No more emails please.',
    'Do not contact us again', 'Please don’t message me.', 'Unsubscribe me', 'Stop sending us emails.',
    'I don’t want emails', 'Please do not send me an email.', 'No marketing emails, thanks.']) {
    const note = { ...alex, text };
    assert.equal(decision(note), 'feedback', text);
    assert.equal(suggestion(seed, note), null, text);
  }
});

test('Explicit faults get the same treatment across familiar phrasings', () => {
  for (const text of ['The shower isn’t working', 'The shower did not work', 'The shower is broken',
    'Our light was not working', 'Our air conditioner stopped working', 'The TV doesn’t work.']) {
    const note = { ...alex, text };
    assert.equal(decision(note), 'service', text);
    assert.equal(suggestion(seed, note), null, text);
  }
});

test('Do not reinterpret a past stay, a person or a modal verb as a planned visit', () => {
  for (const text of ['Thanks for the lovely stay in July.', 'We enjoyed our June visit.',
    'My daughter Summer loved the garden.', 'May we have a quiet room?', 'We stayed last August.',
    'We had a lovely stay in July.', 'My daughter Summer wants a quiet room.', 'My son is named August.']) {
    const draft = suggestion(seed, { ...alex, text }).body;
    assert.doesNotMatch(draft, /in (July|June|summer|May|August)/i, text);
  }
  for (const when of ['May', 'August', 'spring', 'November']) {
    const note = { ...alex, text: 'Could we have a quiet room in ' + when + '?' };
    assert.ok(suggestion(seed, note).body.includes('in ' + when));
  }
});
