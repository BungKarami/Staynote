# Staynote build checklist

From **Hackathon Practice**, run `node Staynote/server.mjs` and open http://127.0.0.1:4177/. No install. Run tests from **Staynote** with `node --test "tests/*.test.mjs"`.

## 1. Plan and foundation
- [x] Read the source kit and sample records. Node 22.23.1 is installed. The kit has no prior app, package manager, build process or Git repository.
- [x] Inspected the board in the in-app browser and the original 887×1774 guest, 1536×1024 desk and reply references and 1774×887 illustration. Started the loopback server. Server allow-list test passed.
- [x] Defined shared tokens and controls in style.css. Keep the 2:1 unfiltered postcard, serif names and quotes, green 76px header, single paper sheet, roughly 32% list, eucalyptus selection and receipt, wattle choice and one brass key. Use 44px targets and a single mobile pane under 800px. Use the written rules for empty fields, opt-in, risk copy and secondary actions.
- [x] Use one browser, native JavaScript modules, local artwork and the supplied JSON. Separate note rules, money, storage, navigation and views. Keep data out of links. No external requests or real sends.

## 2. Build the connected journey
- [x] Guest note → consent validation → confirmation → Jo’s open list. In-app browser, 390×844. Blank note blocked. Double-clicking Alex’s edited October request gave one additional open note in the second tab. Confirmation survived reload and opened the correct unknown-history record. Six Node tests passed.
- [x] Per-note visit facts, service review, manual flag, permission checks, draft and the one-night comparison. Browser observed +$30, +$20 and −$20, $0 for Sam, no invitation for Mia and Ben’s recorded task after reload.
- [x] Review → edit → guest preview → simulated enquiry → save → reviewed → reopen. Stored drafts are distinct from explicit saves. The guest-facing message, separate reward and enquiry contain no owner comparison. Invalid storage has reset and temporary options.

## 3. Functional checks
- [x] 16 built-in tests across the seven groups. Browser scenarios 1–5 passed in isolated Chromium 149 contexts. Guest role switch and end-to-end save also passed in Chrome 159. Verified storage denial, write failure, corrupted data, offers, per-note drafts and back navigation, empty list, opt-out, two resets and unrelated keys. No clipboard feature.
- [x] Keyboard-only guest → reply → enquiry → save → offer radios → reset passed at 1280×720. The first layout sweep passed 1440×900, 1280×720, 390×844, 320×720, 768×1024, 800×800, 1024×768, 640×360 and unbroken inputs. Zoom reflow simulated at 2×. Screenshot assessment and refinements follow in milestone 4.

## 4. Visual review
- [x] Compared the desk, guest form and reply with design/board.html. Retained the original postcard, fixed a short-page background seam, adjusted type and quote wrapping, grouped the one-night assumptions, kept the rust warning and review action visible together, improved narrow confirmation buttons.
- [x] New browser regressions first reproduced and then passed. At 1280×720 Review reply ends at y=700 for the default and the 25% loss. Opting in reveals the submit button. A second-tab submission preserves Jo’s editing focus. All four requested widths rechecked.

## 5. Independent review
- [x] Four independent Codex reviews delivered. A separate calculation using integer cents agreed on all three offers, the direct baseline and the cost of redeeming a perk without a switch.
- [x] Reproduced and corrected misleading opt-in, past-date and service wording. All 20 Node checks pass. Chromium confirmed the example preserves edits, the menu closes on keyboard exit and temporary sessions describe what actually persisted.
- [x] Serialised browser changes with Web Locks. Reproduced delayed reviews and unseen discounts, then verified the outdated action stops. A guest arriving while Jo types updates only the list. Confirmed that a pending draft cannot restore old state after reset, three guests submitting together stay distinct, and a reset on a guest-facing page returns it to a blank form.
- [x] Checked touch-only input including double tap and reduced motion, deny-storage and deny-lock fallbacks, keyboard, 2× Chrome pinch zoom and narrower desktop reflow. The layout check passed 11 viewport sizes and long inputs. All 21 Node checks pass.

## 6. Delivery
- [x] Stopped and restarted the actual loopback server with the documented command. An independent Chromium session detected the outage, reloaded the new note and exact draft, saved, reset and confirmed four original notes after reload.
- [x] Timed browser rehearsal passed in 83.06 seconds at 1280×720. Repeated at 1440×900 and checked the second reset after reload. Saved 16 original PNGs in an offline project index and an optional ZIP. All offline downloads matched the original files.
- [x] An isolated browser buffer error exposed a missing recovery action. Verified the reload and retry controls after deliberately interrupting the main module, desk module and guest JSON at 320px.
- [x] A Chrome 159 stress run exposed late local-storage delivery even with the browser lock. Replaced whole-list writes with one namespaced record per changed guest, tied to the reset session. A test that lost the fifth draft passed all 60 pairs in both orders. All 24 Node checks pass.
- [x] Final run passed 14 syntax checks, 24 built-in tests, all 28 saved browser scenarios on Chromium 149 and Chrome 159, 11 viewport layouts, long words and zoom. Every screenshot matched the new capture byte for byte. Two additional server restarts retained Alex, the draft and the saved reply.
- [x] Rehearsed again with the final storage format in 83.09 seconds including reset. Repeated at 1440×900, reset and reloaded to four examples. The [guide](../DEMO.md), [verification report](../VERIFICATION.md), [technical notes](README.md) and [16 offline PNGs](../screenshots/index.html) are ready.

**Last verified** — All six prototype milestones complete. No known demo blocker remains. Use one browser and fictional data. Actual presenter timing and projector hardware are untested. The next presentation phase remains outside this build.
