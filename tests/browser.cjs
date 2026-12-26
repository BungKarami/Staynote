// Optional browser checks. Supply an isolated Playwright Chromium browser.
// Staynote, its server and the built-in test suite do not load a browser driver.
const assert = require('node:assert/strict');
const seed = require('../demo/guests.json');
const url = 'http://127.0.0.1:4177/';
const key = 'staynote:golden-wattle:demo:v1';

const role = (p, type, name) => p.getByRole(type, { name, exact: typeof name === 'string' });
const link = (p, name) => role(p, 'link', name);
const button = (p, name) => role(p, 'button', name);
const radio = (p, name) => role(p, 'radio', name);
const text = (p, name) => role(p, 'textbox', name);
const body = p => p.locator('body').innerText();
const main = p => p.locator('main:visible').innerText();
// Inspect the physical records independently of the application's reader.
const local = p => p.evaluate(k => {
  const demo = JSON.parse(localStorage.getItem(k));
  const prefix = k + ':record:' + demo.epoch + ':';
  const records = Object.keys(localStorage).filter(key => key.startsWith(prefix))
    .map(key => JSON.parse(localStorage.getItem(key)))
    .sort((a, b) => a.created - b.created || b.note.id.localeCompare(a.note.id));
  for (const { note } of records) {
    const index = demo.notes.findIndex(n => n.id === note.id);
    if (index < 0) demo.notes.unshift(note);
    else demo.notes[index] = note;
  }
  return demo;
}, key);
const focus = p => p.evaluate(() => document.activeElement.id || document.activeElement.innerText?.trim().slice(0, 40));

// Queue behind any pending change without retrying it or using fixed delays.
const settled = p => p.evaluate(k => navigator.locks.request(k, () => true), key);

async function activate(p, control) {
  await control.click();
  await settled(p);
}

const follow = (p, label) => activate(p, link(p, label));
const choose = (p, label) => activate(p, radio(p, label));
const pressButton = (p, label) => activate(p, button(p, label));

async function visit(p, hash = '') {
  await p.goto(url + hash);
  await p.locator('.masthead, .postcard, .recovery .buttons').first().waitFor();
}

async function note(p, name) {
  await follow(p, new RegExp('^' + name + ' '));
}

async function openReset(p) {
  await p.locator('summary').click();
  await button(p, 'Reset sample data').click();
  await p.getByRole('dialog').waitFor();
}

async function reset(p) {
  await openReset(p);
  assert.equal(await focus(p), 'Cancel');
  await button(p.getByRole('dialog'), 'Reset sample data').click();
  await p.getByText('Four sample notes restored.', { exact: true }).waitFor({ state: 'attached' });
  await link(p, 'Open 4').waitFor();
  await link(p, 'Reviewed 0').waitFor();
  assert.deepEqual((await local(p)).notes, seed.notes);
}

async function newGuest(p, content, invite = true) {
  await link(p, 'Guest view').click();
  if (content) await p.locator('#note-text').fill(content);
  else await button(p, 'Try an example').click();
  if (invite) await p.getByRole('checkbox').check();
  await button(p, 'Leave my note').click();
  await follow(p, 'View at Jo’s desk');
}

const msg = (p) => text(p, 'Your message');
const noMarketing = async (p) => {
  assert.equal(await p.getByRole('radio').count(), 0);
  assert.doesNotMatch(await main(p), /Review reply|Your message|Preview as guest|Save reply|Check dates with Jo|[+−]\$|No perk|25% off/);
};

const rules = {

  async guest_submission(p, ctx) {
    await visit(p);
    assert.equal(p.url(), url);
    assert.equal(await p.title(), 'Guest notes · Staynote');
    assert.match(await main(p), /Ellie Hart/);
    assert.equal(await p.locator('.row').count(), 4);
    const owner = await ctx.newPage();
    await visit(owner);
    await follow(p, 'Guest view');
    const field = p.locator('#note-text');
    assert.equal(await field.inputValue(), '');
    assert.equal(await p.getByRole('checkbox').isChecked(), false);
    await field.fill('   ');
    await pressButton(p, 'Leave my note');
    assert.equal(await focus(p), 'note-text');
    assert.match(await body(p), /Write a note/);
    await field.fill('x'.repeat(501));
    await pressButton(p, 'Leave my note');
    assert.equal((await field.inputValue()).length, 501);
    assert.match(await body(p), /Shorten/);
    await field.fill('  <b>Thanks</b>  ');
    await pressButton(p, 'Leave my note');
    assert.match(await body(p), /You haven’t signed up/);
    await follow(p, 'View at Jo’s desk');
    assert.equal(await p.locator('blockquote b').count(), 0);
    assert.match(await main(p), /<b>Thanks<\/b>/);
    await noMarketing(p);
    assert.equal((await local(p)).notes[0].email, null);
    await link(owner, 'Open 5').waitFor();
    await follow(p, 'Guest view');
    await pressButton(p, 'Try an example');
    assert.equal(await field.inputValue(), seed.exampleSubmission.text);
    const october = seed.exampleSubmission.text.replace('August', 'October');
    await field.fill(october);
    const check = p.getByRole('checkbox');
    await check.check();
    const name = text(p, 'Demo name');
    const email = text(p, 'Demo email');
    assert.equal(await email.inputValue(), 'alex@example.test');
    await name.fill('  ');
    await email.fill('alex@invalid.test');
    await pressButton(p, 'Leave my note');
    assert.equal(await focus(p), 'name');
    assert.match(await body(p), /fictional name/);
    await name.fill('Casey Demo');
    await pressButton(p, 'Leave my note');
    assert.equal(await focus(p), 'email');
    assert.match(await body(p), /ending in @example.test/);
    assert.equal(await field.inputValue(), october);
    await check.uncheck();
    for (const id of ['#email', '#name']) {
      assert.equal(await p.locator(id).inputValue(), '');
      assert.ok(await p.locator(id).isHidden());
    }
    await check.check();
    assert.equal(await email.inputValue(), seed.exampleSubmission.email);
    assert.equal(await name.inputValue(), seed.exampleSubmission.name);
    await button(p, 'Leave my note').dblclick();
    await settled(p);
    assert.match(await body(p), /Thanks\. Jo can read your note\./);
    assert.match(await body(p), /asked for an email/);
    await p.reload();
    await link(p, 'View at Jo’s desk').waitFor();
    await link(owner, 'Open 6').waitFor();
    assert.equal(await link(owner, /^Alex Bell/).count(), 1);
    assert.doesNotMatch(p.url(), /alex|bell|october|example|quiet/i);
    const add = (await local(p)).notes[0];
    assert.equal(add.text, october);
    assert.equal(add.channel, 'unknown');
    await follow(p, 'View at Jo’s desk');
    assert.match(await main(p), /Alex Bell/);
    assert.equal(await p.locator('blockquote').textContent(), '“' + october);
    assert.doesNotMatch(await main(p), /August|site fee|\$/);
    await follow(p, 'Review reply');
    assert.match(await msg(p).inputValue(), /October.*quiet room/);
    assert.doesNotMatch(await main(p), /August|site fee|\$/);
    await note(owner, 'Alex');
    assert.match(await main(owner), /October/);
    console.log('  4→5→6 with one Alex, literal markup, October suggestion, anonymous feedback and two tabs');
  },

  async permissions(p) {
    await visit(p);
    await note(p, 'Mia');
    await noMarketing(p);
    assert.match(await main(p), /First visit.*Booking site/);
    await note(p, 'Ben');
    await noMarketing(p);
    assert.match(await main(p), /Check the heater/);
    await pressButton(p, 'Record follow-up');
    await p.reload();
    await button(p, 'Remove follow-up').waitFor();
    await pressButton(p, 'Remove follow-up');
    assert.ok(await button(p, 'Record follow-up').isVisible());
    await note(p, 'Sam');
    assert.match(await main(p), /spring/);
    assert.match(await main(p), /\$0/);
    assert.equal(await p.getByRole('radio').count(), 0);
    await follow(p, 'Review reply');
    assert.match(await msg(p).inputValue(), /Sam.*spring/);
    assert.doesNotMatch(await main(p), /30/);
    await pressButton(p, 'Preview as guest');
    assert.doesNotMatch(await body(p), /Ben|Mia|Ellie|spring.*30|fee|booking site|direct booking preview|\$/i);
    await p.goBack();
    await settled(p);
    assert.equal(await focus(p), 'preview');
    await follow(p, 'Back to note');
    await pressButton(p, 'Flag a problem');
    await noMarketing(p);
    await pressButton(p, 'Remove flag');
    await link(p, 'Review reply').waitFor();
    for (const id of [2, 3]) for (const page of ['reply', 'preview', 'enquiry']) {
      await p.goto(url + '#' + page + '/' + id);
      await p.waitForURL(url + '#open');
      assert.equal(await msg(p).count(), 0);
      assert.doesNotMatch(await body(p), /Save reply|Preview as guest|Check dates with Jo/);
    }
    await newGuest(p, 'The shower is broken');
    await noMarketing(p);
    assert.match(await main(p), /Review the problem first/);
    await newGuest(p, 'Lovely garden.');
    await follow(p, 'Review reply');
    assert.match(await msg(p).inputValue(), /thanks for your note\. Send me your dates/);
    assert.doesNotMatch(await msg(p).inputValue(), /room|October|July|August/);
    await newGuest(p, 'A separate note that declines contact.', false);
    await noMarketing(p);
    assert.equal((await local(p)).notes[0].email, null);
  },

  async money_and_draft(p) {
    await visit(p);
    const copy = 'Hi Ellie, send me your July dates. I’ll check Room Seven for you.\nWe can talk on Friday.\nWarmly, Jo';
    for (const [option, direct, diff, summary, visible] of [
      ['No perk', '$200', '+$30', '$30 more', ''],
      ['$10 perk', '$190', '+$20', '$20 more', 'breakfast voucher for two'],
      ['25% off', '$150', '−$20', '$20 less', '25% off one night'],
      ['No perk', '$200', '+$30', '$30 more', '']
    ]) {
      await choose(p, option);
      assert.ok(await radio(p, option).isChecked());
      assert.equal(await p.locator('input[name=offer]:checked').count(), 1);
      assert.deepEqual(await p.locator('dd').allInnerTexts(), ['$170', direct, diff]);
      if (option === '25% off') assert.ok((await main(p)).includes('You’d give up $50 to save a $30 fee. That leaves you $20 behind.'));
      if (option === '$10 perk') assert.ok((await main(p)).includes('costs $10'));
      await follow(p, 'Review reply');
      assert.ok((await main(p)).includes(summary));
      assert.ok((await main(p)).includes(option));
      if (!(await msg(p).inputValue()).includes('Friday')) {
        assert.match(await msg(p).inputValue(), /Hi Ellie, we’d love to see you in July/);
        await msg(p).fill('  ');
        await settled(p);
        await pressButton(p, 'Preview as guest');
        assert.equal(await focus(p), 'message');
        assert.match(await main(p), /Write a message/);
        await pressButton(p, 'Save reply');
        assert.equal(await focus(p), 'message');
        assert.equal((await local(p)).notes[0].status, 'open');
        await msg(p).fill(copy);
        await settled(p);
      }
      assert.equal(await msg(p).inputValue(), copy);
      await p.reload();
      await msg(p).waitFor();
      assert.equal(await msg(p).inputValue(), copy);
      await pressButton(p, 'Preview as guest');
      assert.equal(await p.locator('.saved-body').innerText(), copy);
      assert.equal(await p.locator('.reward').count(), visible ? 1 : 0);
      if (visible) assert.ok((await main(p)).includes(visible));
      assert.doesNotMatch(await p.locator('body').textContent(), /Ben|Mia|Sam|Alex|booking site|fee of|commission|\$|internal|invitations welcome/i);
      await follow(p, 'Check dates with Jo');
      assert.ok((await main(p)).includes('In a live motel this would go to reception. No request was sent.'));
      await follow(p, 'Back to invitation');
      assert.equal(await focus(p), 'contact-link');
      await follow(p, 'Back to reply');
      assert.equal(await focus(p), 'preview');
      assert.equal(await msg(p).inputValue(), copy);
      await pressButton(p, /Check dates with Jo/);
      await follow(p, 'Back to reply');
      assert.equal(await focus(p), 'direct-preview');
      assert.equal(await msg(p).inputValue(), copy);
      await follow(p, 'Back to note');
      assert.ok(await radio(p, option).isChecked());
      await note(p, 'Ben');
      await noMarketing(p);
      await note(p, 'Ellie');
      assert.ok(await radio(p, option).isChecked());
    }
    await choose(p, '$10 perk');
    await follow(p, 'Review reply');
    await pressButton(p, 'Save reply');
    await p.reload();
    await link(p, 'Reviewed 1').waitFor();
    assert.match(await main(p), /Reply saved on this device\. No email was sent\./);
    assert.equal(await p.locator('.saved-body').innerText(), copy);
    assert.equal((await local(p)).notes[0].saved.offer, 'coffee');
    await follow(p, 'Preview as guest');
    assert.match(await main(p), /voucher for two/);
    await follow(p, 'Back to note');
    assert.equal(await focus(p), 'saved-preview');
    await pressButton(p, 'Reopen note');
    await link(p, 'Open 4').waitFor();
    assert.ok(await radio(p, '$10 perk').isChecked());
    await follow(p, 'Review reply');
    assert.equal(await msg(p).inputValue(), copy);
    await note(p, 'Sam');
    await follow(p, 'Review reply');
    assert.doesNotMatch(await msg(p).inputValue(), /Ellie|Friday|voucher/);
  },

  async list_reset(p, ctx) {
    await visit(p);
    await p.evaluate(() => localStorage.setItem('demo-unrelated', 'stay'));
    await follow(p, 'Reviewed 0');
    assert.match(await body(p), /No reviewed notes yet/);
    await follow(p, 'View open notes');
    for(let i = 3; i >= 0; i--) {
      await pressButton(p, 'Mark reviewed');
      await link(p, 'Open ' + i).waitFor();
    }
    assert.match(await body(p), /All caught up/);

    await follow(p, 'View reviewed notes');
    await pressButton(p, 'Reopen note');
    await link(p, 'Open 1').waitFor();
    await choose(p, '25% off');
    await follow(p, 'Review reply');
    await msg(p).fill('Please keep my draft.');
    await settled(p);
    const before = await local(p);
    await openReset(p);
    await pressButton(p, 'Cancel');
    await p.getByRole('dialog').waitFor({ state: 'hidden' });
    assert.deepEqual(await local(p), before);
    assert.equal(await msg(p).inputValue(), 'Please keep my draft.');
    await openReset(p);
    await p.keyboard.press('Escape');
    assert.deepEqual(await local(p), before);
    await newGuest(p);
    const stale = p.url();
    await follow(p, 'Review reply');
    await msg(p).fill('This should go.');
    await settled(p);
    const second = await ctx.newPage();
    await visit(second, '#guest');
    await button(second, 'Try an example').click();
    await second.getByRole('checkbox').check();
    for(let i = 0; i < 2; i++) {
      await reset(p);
      assert.ok(await radio(p, 'No perk').isChecked());
      assert.equal(await p.evaluate(() => localStorage.getItem('demo-unrelated')), 'stay');
    }
    await p.goBack();
    await settled(p);
    await link(p, 'Open 4').waitFor();
    assert.doesNotMatch(await body(p), /Alex|Please keep|This should go/);
    await p.goto(stale);
    await p.waitForURL(url + '#open');
    assert.equal((await local(p)).notes.length, 4);
    await visit(second, '#guest');
    assert.equal(await second.locator('#note-text').inputValue(), '');
    assert.ok(!await second.getByRole('checkbox').isChecked());
    await link(second, 'Jo’s desk').click();
    await link(second, 'Open 4').waitFor();
  },

  async unavailable_storage(p, ctx) {
    await ctx.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get () {
          throw new DOMException('Denied', 'SecurityError');
        }
      });
    });
    await visit(p);
    assert.match(await body(p), /Temporary demo.*lost on reload/);
    await newGuest(p);
    await follow(p, 'Review reply');
    await msg(p).fill('This tab only.');
    await settled(p);
    await pressButton(p, 'Preview as guest');
    assert.match(await main(p), /This tab only/);
    await follow(p, 'Back to reply');
    await pressButton(p, 'Save reply');
    await link(p, 'Reviewed 1').waitFor();
    await p.reload();
    await link(p, 'Open 4').waitFor();
    assert.doesNotMatch(await body(p), /Alex/);
  },

  async quota_at_save(p) {
    await visit(p);
    await follow(p, 'Review reply');
    await p.evaluate(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException('Full', 'QuotaExceededError');
      };
    });
    await msg(p).fill('Should not disappear.');
    await settled(p);
    assert.match(await body(p), /Temporary demo.*lost on reload/);
    await pressButton(p, 'Save reply');
    assert.match(await main(p), /Should not disappear/);
    await follow(p, 'Preview as guest');
    assert.match(await main(p), /Should not disappear/);
  },

  async corrupt_data(p) {
    await visit(p);
    await p.evaluate((k) => {
      localStorage.setItem('demo-unrelated', 'stay');
      localStorage.setItem(k, '{broken');
    }, key);
    await p.reload();
    await button(p, 'Use temporary demo').waitFor();
    await pressButton(p, 'Reset sample data');
    await pressButton(p, 'Cancel');
    await pressButton(p, 'Use temporary demo');
    assert.match(await body(p), /Temporary demo/);
    await link(p, 'Open 4').waitFor();
    assert.equal(await p.evaluate((k) => localStorage.getItem(k), key), '{broken');
    await p.reload();
    await button(p, 'Use temporary demo').waitFor();
    await pressButton(p, 'Reset sample data');
    await button(p.getByRole('dialog'), 'Reset sample data').click();
    await link(p, 'Open 4').waitFor();
    assert.deepEqual((await local(p)).notes, seed.notes);
    assert.equal(await p.evaluate(() => localStorage.getItem('demo-unrelated')), 'stay');
    await p.reload();
    await link(p, 'Open 4').waitFor();
  },

  async optout_and_consent(p) {
    await visit(p);
    await follow(p, 'Guest view');
    await pressButton(p, 'Try an example');
    await p.getByRole('checkbox').check();
    await text(p, 'Demo name').fill('Casey Demo');
    await text(p, 'Demo email').fill('casey@example.test');
    await p.getByRole('checkbox').uncheck();
    await pressButton(p, 'Leave my note');
    await follow(p, 'View at Jo’s desk');
    await noMarketing(p);
    assert.doesNotMatch(JSON.stringify(await local(p)), /Casey|casey@|alex@/);
    const id = (await local(p)).notes[0].id;
    await p.goto(url + '#reply/' + id);
    await p.waitForURL(url + '#open');
    assert.equal(await msg(p).count(), 0);
    await newGuest(p, 'I’d like to stay in April. Can we request Room 7?');
    await follow(p, 'Review reply');
    assert.match(await msg(p).inputValue(), /April.*Room Seven/);
    await follow(p, 'Back to note');
    await pressButton(p, 'Flag a problem');
    await p.goBack();
    await settled(p);
    assert.equal(await msg(p).count(), 0);
  },

  async keyboard_only(p) {
    await p.setViewportSize({ width: 1280, height: 720 });
    await visit(p);
    const press = async (keys) => {
      for (const k of keys.split(' ')) {
        await p.keyboard.press(k);
        await settled(p);
      }
    };
    const expectFocus = async (name) => assert.equal(await focus(p), name);
    const ring = async () => assert.ok(await p.evaluate(() => {
        const active = document.activeElement;
        const focusRing = getComputedStyle(active.matches('[type=radio]') ? active.parentElement : active);
        return active.matches(':focus-visible') && parseFloat(focusRing.outlineWidth) > 1;
      }), 'Visible focus on ' + await focus(p));
    await press('Tab');
    await expectFocus('Guest view');
    await ring();
    await press('Enter Tab');
    await expectFocus('note-text');
    await ring();
    await press('Tab Tab Tab Enter');
    await expectFocus('note-text');
    await ring();
    assert.match(await body(p), /Write a note/);
    await press('Tab Enter');
    await expectFocus('note-text');
    await press('Tab Space');
    assert.ok(await p.getByRole('checkbox').isChecked());
    await press('Tab');
    await expectFocus('name');
    await press('Tab Tab');
    await expectFocus('Leave my note');
    await ring();
    await press('Enter Tab');
    await expectFocus('View at Jo’s desk');
    await press('Enter');
    assert.match(await main(p), /quiet room/);
    await press('Tab Tab Tab');
    await expectFocus('review-reply');
    await ring();
    await press('Enter Tab');
    await expectFocus('message');
    await ring();
    await press('Control+End');
    await p.keyboard.type(' Enjoy your weekend.');
    await press('Tab Tab Tab');
    await expectFocus('preview');
    await ring();
    await press('Enter');
    assert.match(await main(p), /Enjoy your weekend/);
    await press('Tab');
    await expectFocus('contact-link');
    await ring();
    await press('Enter Tab Enter');
    await expectFocus('contact-link');
    await press('Shift+Tab');
    await expectFocus('return-reply');
    await press('Enter');
    await expectFocus('preview');
    await ring();
    await press('Shift+Tab Space');
    assert.match(await main(p), /Reply saved/);
    await press('Shift+Tab Shift+Tab Shift+Tab Enter');
    assert.match(await main(p), /Ellie Hart/);
    await press('Tab');
    await expectFocus('offer-none');
    await ring();
    await press('ArrowRight');
    await expectFocus('offer-coffee');
    await ring();
    await press('ArrowRight');
    await expectFocus('offer-quarter');
    await ring();
    assert.match(await main(p), /−\$20/);
    await press('ArrowRight');
    await expectFocus('offer-none');
    await ring();
    for(let i = 0; i < 12; i++) {
      if (await focus(p) === 'Demo') break;
      await press('Shift+Tab');
    }
    await expectFocus('Demo');
    await press('Enter Tab Enter');
    await expectFocus('Cancel');
    await ring();
    await press('Tab Enter');
    await link(p, 'Open 4').waitFor();
    await link(p, 'Reviewed 0').waitFor();
    assert.deepEqual((await local(p)).notes, seed.notes);
  },

  async compact_actions(p) {
    await visit(p);
    const findings = [];
    for (const [w, h] of [
      [1280, 720],
      [1440, 900]
    ]) {
      await p.setViewportSize({ width: w, height: h });
      for (const option of ['No perk', '$10 perk', '25% off']) {
        await choose(p, option);
        const box = await link(p, 'Review reply').boundingBox();
        if (box.y + box.height > h) findings.push([w, option, Math.round(box.y + box.height), h]);
      }
    }
    assert.deepEqual(findings, []);
  },

  async editing_across_tabs(p, ctx) {
    await visit(p);
    await follow(p, 'Review reply');
    await msg(p).fill('Waiting for guest.');
    await settled(p);
    await msg(p).press('End');
    assert.equal(await focus(p), 'message');
    const guest = await ctx.newPage();
    await visit(guest);
    await newGuest(guest);
    await link(p, 'Open 5').waitFor();
    assert.equal(await msg(p).inputValue(), 'Waiting for guest.');
    assert.equal(await focus(p), 'message');
    await p.keyboard.type(' Ready.');
    assert.equal(await msg(p).inputValue(), 'Waiting for guest. Ready.');
  },

  async guest_button_reachable(p) {
    await p.setViewportSize({ width: 1280, height: 720 });
    await visit(p, '#guest');
    await pressButton(p, 'Try an example');
    await p.getByRole('checkbox').check();
    const submit = await button(p, 'Leave my note').boundingBox();
    assert.ok(submit.y + submit.height <= 720, 'Submit pushed off screen ' + (submit.y + submit.height));
  },

  async example_preserves_text(p) {
    await visit(p, '#guest');
    const field = p.locator('#note-text');
    await pressButton(p, 'Try an example');
    const changed = seed.exampleSubmission.text.replace('August', 'October');
    await field.fill(changed);
    assert.ok(!await button(p, 'Try an example').isVisible() || !await button(p, 'Try an example').isEnabled());
    assert.equal(await field.inputValue(), changed);
    await field.fill('');
    assert.ok(await button(p, 'Try an example').isEnabled());
    await field.fill('Please do not send us emails. The shower isn’t working.');
    await p.getByRole('checkbox').check();
    assert.match(await body(p), /feedback only/i);
    await pressButton(p, 'Leave my note');
    assert.match(await main(p), /You haven’t signed up/);
    await follow(p, 'View at Jo’s desk');
    await noMarketing(p);
    assert.match(await main(p), /Feedback only/);
    assert.doesNotMatch(await main(p), /Invitations welcome/);
    assert.match(await main(p), /Review the problem first/);
    assert.equal((await local(p)).notes[0].email, null);
  },

  async menu_focus(p) {
    for (const width of [320, 390]) {
      await p.setViewportSize({ width, height: 720 });
      await visit(p);
      await p.locator('summary').click();
      await p.keyboard.press('Tab');
      assert.equal(await focus(p), 'Reset sample data');
      await p.keyboard.press('Tab');
      assert.ok(await p.locator('.menu').isHidden());
      assert.match(await focus(p), /Open/);
    }
  },

  async temporary_words(p, ctx) {
    await ctx.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get () {
          throw new DOMException('Denied', 'SecurityError');
        }
      });
    });
    await visit(p);
    await note(p, 'Ben');
    await pressButton(p, 'Record follow-up');
    assert.doesNotMatch(await main(p), /on this device/);
    await note(p, 'Ellie');
    await follow(p, 'Review reply');
    await pressButton(p, 'Save reply');
    assert.doesNotMatch(await body(p), /on this device/);
    assert.match(await main(p), /this tab/);
  },

  // Hold back storage events so the UI stays one revision behind the other tab.
  async stale_action(p, ctx) {
    await p.addInitScript(() => window.addEventListener('storage', (e) => e.stopImmediatePropagation()));
    await visit(p);
    const other = await ctx.newPage();
    await visit(other);
    await button(other, 'Mark reviewed').click();
    await link(other, 'Reviewed 1').waitFor();
    assert.match(await main(p), /Ellie Hart/);
    await pressButton(p, 'Mark reviewed');
    await link(p, 'Reviewed 1').waitFor();
    assert.equal((await local(p)).notes[1].status, 'open');
    assert.match(await body(p), /changed in another tab/i);
  },

  async stale_offer(p, ctx) {
    await p.addInitScript(() => window.addEventListener('storage', (e) => e.stopImmediatePropagation()));
    await visit(p);
    await follow(p, 'Review reply');
    await msg(p).fill('No discount for this reply.');
    await settled(p);
    const other = await ctx.newPage();
    await visit(other);
    await radio(other, '25% off').click();
    await settled(other);
    await other.getByText('−$20', { exact: true }).waitFor();
    assert.match(await main(p), /No perk/);
    await pressButton(p, 'Save reply');
    await p.getByText(/changed in another tab/i).first().waitFor({ state: 'attached' });
    const current = (await local(p)).notes[0];
    assert.equal(current.status, 'open');
    assert.equal(current.saved, undefined);
    assert.equal(current.draft.offer, 'quarter');
    assert.equal(current.draft.body, 'No discount for this reply.');
    assert.match(await main(p), /25% off/);
  },

  async denied_reset(p) {
    await visit(p);
    await newGuest(p);
    await openReset(p);
    await p.evaluate(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException('Full', 'QuotaExceededError');
      };
    });
    await button(p.getByRole('dialog'), 'Reset sample data').click();
    await link(p, 'Open 4').waitFor();
    assert.match(await body(p), /reset.*only.*tab|only.*tab.*reset/i);
    assert.equal((await local(p)).notes.length, 5);
    await p.reload();
    await link(p, 'Open 5').waitFor();
  },

  // Deliberately queue multiple tabs behind the real browser storage lock.
  async held_lock(p, ctx) {
    await visit(p);
    await link(p, 'Review reply').click();
    await msg(p).fill('Before.');
    const guest = await ctx.newPage();
    await visit(guest, '#guest');
    await button(guest, 'Try an example').click();
    await guest.getByRole('checkbox').check();
    const gate = await ctx.newPage();
    await visit(gate);
    await gate.evaluate((k) => new Promise((resolve) => navigator.locks.request(k, () => new Promise((done) => {
            window.releaseForTest = done;
            resolve(true);
          }))), key);
    await msg(p).fill('After.');
    await button(guest, 'Leave my note').click();
    assert.equal((await local(p)).notes[0].draft.body, 'Before.');
    assert.equal((await local(p)).notes.length, 4);
    await gate.evaluate(() => window.releaseForTest());
    await link(guest, 'View at Jo’s desk').waitFor();
    await link(p, 'Open 5').waitFor();
    assert.equal((await local(p)).notes[1].draft.body, 'After.');
    await reset(gate);
    await link(p, 'Open 4').waitFor();
    assert.deepEqual((await local(p)).notes, seed.notes);
  },

  // Queue both orders without waits between clicks. This targets separate
  // processes whose local storage events can trail the browser's lock grant.
  async paired_writes(p, ctx) {
    await visit(p, '#reply/1');
    const guest = await ctx.newPage();
    await visit(guest, '#guest');
    const gate = await ctx.newPage();
    await visit(gate);
    const tabs = [p, guest, gate];
    const edit = value => p.evaluate(body => {
      const field = document.querySelector('#message');
      field.value = body;
      field.dispatchEvent(new Event('input', { bubbles: true }));
    }, value);
    const submit = i => guest.evaluate(number => {
      const field = document.querySelector('#note-text');
      field.value = 'A second-tab note ' + number;
      field.dispatchEvent(new Event('input', { bubbles: true }));
      field.form.requestSubmit();
    }, i);
    for (let i = 1; i <= 60; i++) {
      if (i > 1) {
        await guest.evaluate(() => { location.hash = '#guest'; });
        await guest.locator('#note-text').waitFor();
      }
      await edit('Before ' + i);
      await settled(p);
      await gate.evaluate(k => new Promise(resolve => {
        navigator.locks.request(k, () => new Promise(done => {
          window.releaseForTest = done;
          resolve(true);
        }));
      }), key);
      const draft = 'After ' + i;
      if (i % 2) {
        await edit(draft);
        await submit(i);
      } else {
        await submit(i);
        await edit(draft);
      }
      await gate.evaluate(() => window.releaseForTest());
      await Promise.all(tabs.map(settled));
      await link(guest, 'View at Jo’s desk').waitFor();
      await link(p, 'Open ' + (4 + i)).waitFor();
      await link(gate, 'Open ' + (4 + i)).waitFor();
      const states = await Promise.all(tabs.map(local));
      for (const state of states) {
        assert.equal(state.notes.length, 4 + i);
        assert.equal(state.notes.find(n => n.id === 'ellie').draft.body, draft);
      }
      assert.equal(await msg(p).inputValue(), draft);
    }
    await reset(gate);
    await link(p, 'Open 4').waitFor();
    assert.equal(await gate.evaluate(k => Object.keys(localStorage).filter(s => s.startsWith(k)).length, key), 1);
  },

  async pending_reset(p, ctx) {
    await visit(p);
    await link(p, 'Review reply').click();
    await msg(p).fill('Before reset.');
    const other = await ctx.newPage();
    await visit(other);
    await openReset(other);
    const gate = await ctx.newPage();
    await visit(gate);
    await gate.evaluate((k) => new Promise((resolve) => navigator.locks.request(k, () => new Promise((done) => {
            window.releaseForTest = done;
            resolve(true);
          }))), key);
    await button(other.getByRole('dialog'), 'Reset sample data').click();
    await other.getByRole('dialog').waitFor({ state: 'hidden' });
    await other.evaluate(() => new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f))));
    await msg(p).fill('Stale draft after reset request');
    await gate.evaluate(() => window.releaseForTest());
    await link(other, 'Open 4').waitFor();
    await link(p, 'Review reply').waitFor();
    await p.evaluate((k) => navigator.locks.request(k, () => true), key);
    assert.deepEqual((await local(p)).notes, seed.notes);
  },

  async touch_only(p) {
    const tap = async (el) => {
      await el.tap();
      await settled(p);
    };
    await p.setViewportSize({ width: 390, height: 844 });
    await visit(p);
    assert.equal(await p.evaluate(() => navigator.maxTouchPoints > 0 && matchMedia('(prefers-reduced-motion: reduce)').matches), true);
    assert.equal(await p.locator('summary').evaluate((n) => getComputedStyle(n).transitionDuration), '0s');
    await tap(link(p, 'Guest view'));
    await tap(button(p, 'Try an example'));
    await tap(p.getByText('I’d like an email about my next stay', { exact: true }));
    const leave = button(p, 'Leave my note');
    const b = await leave.boundingBox();
    assert.ok(b.y + b.height <= 844);
    const x = b.x + b.width / 2, y = b.y + b.height / 2;
    await p.touchscreen.tap(x, y);
    await p.touchscreen.tap(x, y);
    await link(p, 'View at Jo’s desk').waitFor();
    assert.equal((await local(p)).notes.length, 5);
    await tap(link(p, 'View at Jo’s desk'));
    assert.match(await main(p), /Alex Bell/);
    await tap(link(p, 'Guest notes'));
    assert.ok(await link(p, 'Open 5').isVisible());
    await tap(link(p, /^Ellie Hart/));
    await tap(radio(p, '25% off'));
    assert.match(await main(p), /−\$20/);
    await tap(radio(p, 'No perk'));
    await tap(link(p, 'Review reply'));
    await msg(p).fill('Can I check your dates, Ellie?');
    await settled(p);
    await tap(button(p, 'Preview as guest'));
    await tap(link(p, 'Check dates with Jo'));
    await tap(link(p, 'Back to invitation'));
    await tap(link(p, 'Back to reply'));
    await tap(button(p, 'Save reply'));
    assert.match(await main(p), /Reply saved on this device/);
    await tap(link(p, 'Guest notes'));
    await tap(link(p, 'Open 4'));
    await tap(link(p, /^Sam Reed/));
    assert.match(await main(p), /\$0/);
    await tap(p.locator('summary'));
    await tap(button(p, 'Reset sample data'));
    await tap(button(p.getByRole('dialog'), 'Reset sample data'));
    await link(p, 'Open 4').waitFor();
    await link(p, /^Ellie Hart/).waitFor();
    assert.deepEqual((await local(p)).notes, seed.notes);
  },

  async overlapping_guests(p, ctx) {
    await visit(p);
    await link(p, 'Review reply').click();
    await msg(p).fill('Starting draft.');
    await settled(p);
    const guests = await Promise.all([ctx.newPage(), ctx.newPage(), ctx.newPage()]);
    for (const [i, g] of guests.entries()) {
      await visit(g, '#guest');
      await g.locator('#note-text').fill('A quiet room in June for guest ' + i + '.');
      await g.getByRole('checkbox').check();
      await text(g, 'Demo name').fill('Visitor ' + i);
    }
    await Promise.all([
      msg(p).fill('Latest guest and editor test.'),
      ...guests.map((g) => button(g, 'Leave my note').dblclick())
    ]);
    for (const g of guests)await link(g, 'View at Jo’s desk').waitFor();
    await link(p, 'Open 7').waitFor();
    const all = await local(p);
    assert.equal(all.notes.find((n) => n.id === 'ellie').draft.body, 'Latest guest and editor test.');
    assert.deepEqual(all.notes.slice(0, 3).map((n) => n.name).sort(), ['Visitor 0', 'Visitor 1', 'Visitor 2']);
    for (const [i, g] of guests.entries()) {
      await link(g, 'View at Jo’s desk').click();
      await settled(g);
      assert.match(await main(g), new RegExp('Visitor ' + i));
      await link(g, 'Review reply').click();
      await settled(g);
      await msg(g).fill('A reply for visitor ' + i + '.');
      await settled(g);
    }
    await Promise.all(guests.map((g) => button(g, 'Save reply').click()));
    await link(p, 'Reviewed 3').waitFor();
    const now = await local(p);
    for (const [i, g] of guests.entries()) {
      assert.equal(now.notes.find((n) => n.name === 'Visitor ' + i).saved.body, 'A reply for visitor ' + i + '.');
    }
    await reset(p);
    for (const g of guests)await link(g, 'Open 4').waitFor();
  },

  async no_web_locks(p, ctx) {
    await ctx.addInitScript(() => Object.defineProperty(Navigator.prototype, 'locks', {
        get () {
          throw new DOMException('Denied', 'SecurityError');
        }
      }));
    await visit(p);
    await link(p, 'Guest view').click();
    await button(p, 'Try an example').click();
    await button(p, 'Leave my note').click();
    await link(p, 'View at Jo’s desk').click();
    await link(p, 'Open 5').waitFor();
    await p.reload();
    await link(p, 'Open 5').waitFor();
    await reset(p);
  },

  async guest_surface_reset(p, ctx) {
    await visit(p);
    const guest = await ctx.newPage();
    await visit(guest);
    await link(guest, 'Guest view').click();
    await button(guest, 'Try an example').click();
    await button(guest, 'Leave my note').click();
    await link(guest, 'View at Jo’s desk').waitFor();
    await link(p, 'Open 5').waitFor();
    await reset(p);
    await guest.waitForURL(url + '#guest');
    assert.equal(await guest.locator('#note-text').inputValue(), '');
    assert.doesNotMatch(await body(guest), /Ellie|Mia|Sam Reed|Ben Collins|Suggested reply/);
    await visit(guest, '#preview/1');
    await link(guest, 'Check dates with Jo').waitFor();
    await reset(p);
    await guest.waitForURL(url + '#guest');
    assert.doesNotMatch(await body(guest), /Ellie|Mia|Sam Reed|Ben Collins|Suggested reply/);
  }
};

// Intentionally interrupt one request. Wait for the failure itself, since the
// JSON load starts after the scripts and can finish after the page load event.
async function verifyStartup(browser, resource) {
  const ctx = await browser.newContext({ viewport: { width: 320, height: 720 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(4500);
  const blocked = url + resource;
  const failures = [], errors = [];
  page.on('requestfailed', request => failures.push(request.url()));
  page.on('request', request => {
    if (!request.url().startsWith(url) || request.method() !== 'GET') errors.push('Unexpected request');
  });
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (!['error', 'warning'].includes(message.type())) return;
    if (message.text().includes('net::ERR_FAILED')) return;
    if (resource.endsWith('.json') && message.text().startsWith('Staynote could not start.')) return;
    errors.push(message.text());
  });
  try {
    await page.route(blocked, route => route.abort('failed'), { times: 1 });
    await Promise.all([
      page.waitForEvent('requestfailed', request => request.url() === blocked),
      page.goto(url)
    ]);
    const retry = link(page, resource.endsWith('.json') ? 'Try again' : 'Reload Staynote');
    await retry.waitFor();
    assert.ok(await page.evaluate(() => innerWidth === document.documentElement.scrollWidth));
    await retry.click();
    await link(page, 'Open 4').waitFor();
    assert.deepEqual((await local(page)).notes, seed.notes);
    assert.deepEqual(failures, [blocked]);
    assert.deepEqual(errors, []);
    console.log('PASS interrupted startup and retry', resource);
  } finally {
    await ctx.close();
  }
}

// No browser profiles are shared between checks or with the presenter.
module.exports = async function verifyStaynote(browser) {
  const failures = [];
  for (const [name, run] of Object.entries(rules)) {
    const touch = name === 'touch_only';
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      isMobile: touch, hasTouch: touch, locale: 'en-AU',
      reducedMotion: touch ? 'reduce' : 'no-preference'
    });
    context.setDefaultTimeout(3600);
    const errors = [];
    context.on('page', page => {
      page.on('console', message => {
        if (['warning', 'error'].includes(message.type())) errors.push(message.text().slice(0, 150));
      });
      page.on('pageerror', error => errors.push(error.message));
      page.on('response', response => {
        if (response.status() >= 400) errors.push(response.status() + ' ' + response.url());
      });
      page.on('requestfailed', req => {
        if (!req.failure()?.errorText?.includes('ERR_ABORTED')) errors.push('Request failed ' + req.url());
      });
    });
    context.on('request', req => {
      if (!req.url().startsWith(url) || req.method() !== 'GET') errors.push('Unexpected request ' + req.method());
    });
    try {
      await run(await context.newPage(), context);
      assert.deepEqual(errors, [], 'Unexpected network, page or console errors');
      console.log('PASS', name);
    } catch (error) {
      console.error('FAIL', name, error.message, errors);
      failures.push(error);
    } finally {
      await context.close();
    }
  }
  for (const resource of ['desk.mjs', 'main.mjs', 'demo/guests.json']) {
    try {
      await verifyStartup(browser, resource);
    } catch (error) {
      console.error('FAIL startup', resource, error.message);
      failures.push(error);
    }
  }
  if (failures.length) throw new AggregateError(failures, 'Browser checks failed');
};

// Run only on explicit invocation, with an existing driver supplied by the caller.
if (require.main === module) {
  const driver = process.argv[2];
  if (!driver) {
    console.error('Use node tests/browser.cjs <path-to-an-existing-playwright-module> [chromium-executable]');
    process.exitCode = 1;
  } else {
    const { chromium } = require(driver);
    const options = process.argv[3] ? { executablePath: process.argv[3] } : { channel: 'chrome' };
    chromium.launch(options).then(async browser => {
      try {
        console.log('Browser', browser.version(), url);
        await module.exports(browser);
      } finally {
        await browser.close();
      }
    }).catch(error => {
      console.error(error);
      process.exitCode = 1;
    });
  }
}
