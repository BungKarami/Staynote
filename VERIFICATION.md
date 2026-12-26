# Staynote | Prototype verification

[Launch and rehearsal](DEMO.md) · [Working rules](behaviour.md) · [Acceptance plan](tests.md) · [Implementation notes](app/README.md) · [Progress](app/PROGRESS.md) · [Screenshot index](screenshots/README.md)

**Decision** — Ready for a local demonstration with fictional data. The full guest → Jo → invitation → enquiry → saved reply route worked on one machine with no external service. There is no production or commercial validation in this result.

## Final checks

| Check | Result | Command or method |
| --- | --- | --- |
| Syntax | 14 of 14 passed | `node --check` on the server, eight application modules and five test files |
| Built-in Node checks | 24 of 24 passed | Local Node 22.23.1, exit 0 |
| Chromium 149.0.7827.55 | 28 of 28 passed | Saved browser suite, isolated contexts, exit 0 |
| Chrome 159.0.8154.113 | 28 of 28 passed | Same saved suite, installed Chrome channel, exit 0 |
| Rehearsal, restart and images | Passed | Timed run and repeat, process restart, two further isolated server restarts and 16 verified PNG downloads |

The initial complete Node, browser, layout, zoom and reference check took 65 seconds. The final saved suite includes 60 pairs of simultaneous changes in both orders, plus three deliberate startup failures. Allow roughly four minutes for the two final browser runs together on this laptop. The scenario timings below include starting the test tools.

## Rehearsal evidence

The final scripted rehearsal at **1280 × 720** included pauses for the presenters. It opened Mia at 1 s, used Alex’s example at 17 s, reached the fifth note at 27 s, opened Ellie at 35 s, demonstrated the loss at 41 s, returned to no perk at 49 s, edited the sentence at 60 s, previewed at 63 s, opened the enquiry at 67 s, saved at 74 s and completed reset at **83.09 s**. The earlier paced run took 83.06 s. A rapid repeat at **1440 × 900** ended with the same four samples and no draft or perk after reload. These are browser timings. Actual speaking pace remains unmeasured.

The restart check used the real local server. With a fifth note and draft present, the test observed the server stop and start again. After reload the stored state matched the pre-stop state. Saving and resetting still worked. The server serves only files. The browser owns the data. With the final per-note store, two additional restarts of a separate loopback test server preserved the new guest, first as an unfinished draft and then as a saved reply. After reset and reload the four examples and one base storage key remained.

## Seven automated requirements

All seven groups in [tests.md](tests.md) passed. The built-in checks use the supplied [guest records](demo/guests.json). [Notes](tests/notes.test.mjs) uses an in-memory storage substitute and simulated denials. [Rules](tests/rules.test.mjs) and [workflow](tests/workflow.test.mjs) use the actual product modules. [Server](tests/server.test.mjs) starts a real loopback listener on a temporary port.

| Group | Expected and observed result | Evidence |
| --- | --- | --- |
| 1. Fees | One choice at a time. The three signed differences match the independent calculation below. | Rules, browser money and draft |
| 2. Baseline | Sam avoids $0. Unknown booking routes have no numeric claim or paid offer. | Rules, permissions, Alex submission |
| 3. Eligibility | Missing or withdrawn permission prevents a draft and preview. Declined contact is absent from storage. Blocked URLs return to a safe list. | Notes, workflow, permission and consent tests |
| 4. Service | Ben, reported faults and manual flags pause invitations. A follow-up is local and reversible. | Rules, workflow, browser service cases |
| 5. Personalisation | July and Room Seven for Ellie, spring for Sam, August or the edited October for Alex. Unclear requests stay neutral. No room guarantee. | Rules and browser text assertions |
| 6. State | Only one benefit, edits survive switching, guest previews hide owner details, blank replies fail, and only the saved guest moves. | Workflow, browser money and draft, keyboard |
| 7. Recovery | Cancel and Escape preserve state. Reset restores exactly four samples and preserves unrelated keys. Denied storage and invalid data give visible recovery. | Notes, server, browser storage and reset tests |

## Financial check

A separate Codex reviewer recalculated the one-night comparison using integer cents from the sample file. The site keeps 15% of $200, or $30. Jo’s baseline is $170. Subtract one incentive cost from a $200 direct night and compare the result with $170. All amounts are AUD before other costs.

| Ellie’s choice | Cost | Site receipt | Direct receipt | Difference if she switches |
| --- | ---: | ---: | ---: | ---: |
| No perk | $0 | $170 | $200 | +$30 |
| Breakfast voucher | $10 | $170 | $190 | +$20 |
| 25% off | $50 | $170 | $150 | −$20 |

For someone already booking direct, a $10 voucher costs $10. Two such vouchers eliminate one $20 gain. The [brief](PRD-Staynote.md) also reconciles at $60,000 gross, $3,600 in fees and $56,400 before other costs. The 40 returning site nights represent at most $1,200 in avoided fees at full price. Ten genuine switches add $300. Losing two $170 site nights would leave Jo $40 behind. These scenarios do not measure revenue growth.

## Six actual-browser checks

The [browser suite](tests/browser.cjs) creates a fresh context for each case. It uses real page controls, local storage and the running server. It monitors browser requests and unexpected page or console errors. Negative cases deliberately deny storage, delay storage events, hold a Web Lock or interrupt one local resource. The in-app browser also exercised Alex’s edited note in two tabs, all four seeded decisions, the enquiry, save and reset.

| Acceptance case | What passed |
| --- | --- |
| 1. New note | Blank and 501-character errors kept the input. A literal `<b>Thanks</b>` remained text. Invalid contact was rejected, unchecking cleared it, and changing August to October reached Jo verbatim with unknown history. Double-click, touch double tap and refresh each left one new record. A second tab updated without a reload. |
| 2. Permission | Mia had no invitation, Ben could record and remove a task, and Sam’s message used spring and $0 avoided fees. Tested direct links, Back, flagged notes, opt-out wording and an unfamiliar request. Preview excluded the other guests and internal comparisons. |
| 3. Money | All three receipts, the signed loss and explanation, the editor summary and the benefit visible to Ellie agreed. Selecting another option removed the previous one while keeping the edited body. |
| 4. Editing | Blank bodies were blocked. A unique sentence survived preview, the local enquiry, return, offer changes, save, refresh and reopen. No email or booking went out. Normal app requests were local GETs only. |
| 5. Rehearsal and failure | Emptied Open, reopened a note, cancelled reset, confirmed twice, followed stale history and checked other storage keys. Verified denied reads, write limits, invalid data, temporary wording, three concurrent submissions and pending actions around reset. Optional clipboard support was omitted, so there is no clipboard permission to fail. |
| 6. Layout and keyboard | Completed the guest, editor, preview, enquiry, save, radio and reset path using only the keyboard. Checked focus rings, validation focus, preview return, menu dismissal, touch-only navigation and reduced motion. Used a 500-character unbroken note, 80-character name and 1,024-character reply. |

### Rendered review

Compared the live form, desk and editor against the [board](design/board.html) and original artwork. The [finished screens](screenshots/index.html) use native text and controls. The offline index was opened without network access and all 16 downloads matched their original PNGs byte for byte. All 16 images were captured again after the storage fix. The new files were byte-identical to the originals.

| Screen | Decision and evidence |
| --- | --- |
| Guest | Kept the illustration edge to edge at 2:1 with the property and brass key above the title. The real form starts empty. The sample action disappears when text exists. Contact stays optional. The check box brings the submit button into view on a short laptop. |
| Desk | The original quote comes first. The 1440-pixel layout has a 76-pixel header and a roughly 32% list. Added counts, review and flag controls, and the one-night assumptions near the amounts. At 1280 × 720 the loss and review button fit together, with the button ending at y=700. At 1440 × 900 it ends at y=868. |
| Editor and preview | The editor keeps the guest selected. The preview switches to the motel postcard. Shifting the terms or returning from the enquiry preserves the personal edit. The phone layout uses a list, detail and editor with back actions. |

Checked **1536 × 1024, 1440 × 900, 1280 × 720, 1024 × 768, 800 × 800, 768 × 1024, 640 × 360, 390 × 844, 380 × 750, 375 × 812 and 320 × 720**. No accidental horizontal scrolling or clipped controls appeared in those checks. Phone content scrolls vertically and long inbox excerpts truncate intentionally. Chrome also passed 2× pinch zoom and five views at an emulated 200% desktop width of 640 × 360 CSS pixels with a 2× device scale. Those checks used browser emulation, without changing the operating system’s zoom settings.

## Independent review and retest

Four separate Codex reviewers covered the requirements, first-use experience, financial reasoning and reliability. This was a code and design review. There was no independent human usability study.

- **Requirements** identified wording that could treat a past stay as a future date or miss a refusal or fault. Added failing examples first, then corrected the rules, permission label and discarded contact data. A match is still a simple language heuristic.
- **First use** raised a hypothesis that a guest might try the example after typing and accidentally replace their request. Reproduced it and protected the field. Moved the sample reminder closer, restored a phone menu cue and confirmed that keyboard focus leaving the menu closes it.
- **Economics** found no numerical mismatch. The reviewer also flagged the temporary-mode confirmation. It now describes tab-only storage when necessary.
- **Reliability** identified two competing-tab races. Delayed events reproduced a wrong second review and a saved discount Jo had not seen. The browser lock now pairs the edit with a check of the displayed note. Stale actions stop, unrelated arrivals leave the editor focused, and an old draft cannot undo a reset. Browser checks wait for the prior action to finish before reading its result. They do not repeat failed clicks.

**Why each note has its own key.** The initial lock fix passed in Chromium. A Chrome run later lost a draft in a deliberately stalled two-tab test. Ten isolated repeats passed, then a faster test reproduced the loss on pair five. The trace showed the next writer received its turn before it received the previous record change. The corrected store writes only one guest under the active session ID and reads changed records over the initial snapshot. Separate Node tests reproduce both orderings and late work after reset. The Chrome stress run then kept every submission and edit through 60 pairs. The retained `paired_writes` case checks three tabs and resets them to four examples. Two people should still avoid editing the same message at once.

**Load recovery.** One repeat run encountered `ERR_NO_BUFFER_SPACE` on a local module. The served file matched disk. The original cause of that browser error was not established. A deliberate interruption reproduced the stuck loading state. A plain reload link now appears after two seconds if the entry code fails. Deliberately blocking the desk module, main module or sample JSON and then using the visible recovery action restored the original four records. The interrupted requests are expected in those three tests.

## Scope and gaps

- Demonstrated on Windows in Chromium-based browsers. Physical phones, projector hardware, assistive technology, Safari and Firefox have not been tested. The practical remaining rehearsal is on the presenters’ actual screen with their own narration.
- Browser-only role switching provides no access control. Known phrases help Jo review notes but cannot interpret all wording or verify real permission. Jo must read the original and can flag a problem. Use a single editing tab if Web Locks are unavailable.
- Suggestions, checkout-code entry, the contact link and the reception outcome are simulations. No real QR capture, cross-device handoff, AI service, availability lookup, storage backend, identity verification, messaging, booking, billing or deployment took place.
- Adoption, conversion, incremental revenue and real-world permission handling remain untested. No local prototype check establishes those outcomes. There is no separate package build, linter, CI or hosted test configured in the source kit.

## Repeating the checks

Use PowerShell from the **Staynote** directory. The first command runs all built-in tests with Node 22.23.1, including its own temporary loopback server.

```powershell
node --test --test-reporter=spec "tests/*.test.mjs"
```

For a manual check, run `node server.mjs`, keep the terminal open and follow the [six browser cases](tests.md) at [Jo’s desk](http://127.0.0.1:4177/). For automation, [tests/browser.cjs](tests/browser.cjs) accepts an existing Playwright module. No driver is loaded by the app or built-in tests. With the server running, use a second PowerShell window in **Staynote**. The first argument is a trusted local Playwright module path. Omit the optional browser path to use installed Chrome.

```powershell
node tests/browser.cjs "<absolute path to existing Playwright module>"
node tests/browser.cjs "<absolute path to existing Playwright module>" "<absolute path to Chromium executable>"
```

The separate visual, restart and timed-rehearsal passes are recorded above. Rerun them after changes to layout, navigation, calculations or persistence. No package was installed for this prototype.

## Run evidence

<details>
<summary>Node test output · exit 0 · 6.2 s</summary>

```text
Syntax checked 14 modules
✔ Trim, count characters and validate only optional demo contact (18.5638ms)
✔ Unchecked contact is discarded, duplicate submission ID stays one note (12.8447ms)
✔ Two stores sync notes and resets, preserving unrelated browser keys (6.5511ms)
✔ Denied reads or writes leave usable in-memory samples (1.0855ms)
✔ Invalid stored data is not silently overwritten and has a reset path (5.5311ms)
✔ Denied lock access allows one action, errors inside an action are never replayed (2.0404ms)
✔ Independent writes from two old snapshots survive in either order (17.8191ms)
✔ Delayed work from the old session cannot restore reset records (1.0066ms)
✔ Unreadable individual records need recovery and reset clears only this demo (2.0053ms)
✔ Each offer replaces the previous one and uses cents on the same AUD night (9.7661ms)
✔ Channel controls both eligibility and the money baseline (14.3828ms)
✔ Permission is local to the note and an issue preempts any offer (1.9262ms)
✔ Personalise only with stated details, never grant availability or execute a request (17.4561ms)
✔ Current reward line contains guest benefits, never owner amounts (1.641ms)
✔ A written request for no contact overrides the checkbox, even with a service issue (5.4421ms)
✔ Explicit faults get the same treatment across familiar phrasings (2.3466ms)
✔ Do not reinterpret a past stay, a person or a modal verb as a planned visit (5.648ms)
✔ Only serve local application resources and read-only sample files (251.4261ms)
✔ Draft and one offer follow only the selected note through a save and reopen (41.394ms)
✔ Blocked guests cannot navigate to, edit, preview or save a reply (2.7585ms)
✔ Empty messages, stale URLs and manual flags are guarded even after refresh (7.8819ms)
✔ Markup is text inside quotes, attribute values and textareas (1.4061ms)
✔ Invalid saved offers, injected drafts and incomplete records trigger recovery (2.7774ms)
✔ A written opt-out with a fault never shows permission or retains contact details (0.4964ms)
ℹ tests 24
ℹ suites 0
ℹ pass 24
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 725.7295
```
</details>

<details>
<summary>Chromium scenario output · exit 0 · 63.0 s</summary>

```text
Browser 149.0.7827.55 http://127.0.0.1:4177/
  4→5→6 with one Alex, literal markup, October suggestion, anonymous feedback and two tabs
PASS guest_submission
PASS permissions
PASS money_and_draft
PASS list_reset
PASS unavailable_storage
PASS quota_at_save
PASS corrupt_data
PASS optout_and_consent
PASS keyboard_only
PASS compact_actions
PASS editing_across_tabs
PASS guest_button_reachable
PASS example_preserves_text
PASS menu_focus
PASS temporary_words
PASS stale_action
PASS stale_offer
PASS denied_reset
PASS held_lock
PASS paired_writes
PASS pending_reset
PASS touch_only
PASS overlapping_guests
PASS no_web_locks
PASS guest_surface_reset
PASS interrupted startup and retry desk.mjs
PASS interrupted startup and retry main.mjs
PASS interrupted startup and retry demo/guests.json
```
</details>

<details>
<summary>Google Chrome scenario output · exit 0 · 137.8 s</summary>

```text
Browser 159.0.8154.113 http://127.0.0.1:4177/
  4→5→6 with one Alex, literal markup, October suggestion, anonymous feedback and two tabs
PASS guest_submission
PASS permissions
PASS money_and_draft
PASS list_reset
PASS unavailable_storage
PASS quota_at_save
PASS corrupt_data
PASS optout_and_consent
PASS keyboard_only
PASS compact_actions
PASS editing_across_tabs
PASS guest_button_reachable
PASS example_preserves_text
PASS menu_focus
PASS temporary_words
PASS stale_action
PASS stale_offer
PASS denied_reset
PASS held_lock
PASS paired_writes
PASS pending_reset
PASS touch_only
PASS overlapping_guests
PASS no_web_locks
PASS guest_surface_reset
PASS interrupted startup and retry desk.mjs
PASS interrupted startup and retry main.mjs
PASS interrupted startup and retry demo/guests.json
```
</details>
