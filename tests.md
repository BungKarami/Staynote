# Staynote · Prototype acceptance

All checks here are proposed. No implementation or app test suite existed at handoff. The expected behaviour comes from [the working rules](behaviour.md) and the [product brief](PRD-Staynote.md). Use the fixed [sample records](demo/guests.json). Keep checks local. Record actual outcomes separately when the app exists.

## Deterministic checks to automate

| Case | Action | Required result |
| --- | --- | --- |
| 1 · Fees | Calculate a $200 night with 15% site commission. | Site $170. Full-price direct $200, difference +$30. $10 reward $190, +$20. 25% off $150, −$20. One offer at a time, no stacking. |
| 2 · Baseline | Choose Sam or submit an unknown guest. | Sam has $0 avoided commission. Unknown history shows no claimed uplift. Neither inherits Ellie’s offer. |
| 3 · Eligibility | Try Mia, missing contact, opt-out after entering an address or an old editor link. | No promotional draft, preview or saved invitation. No email retained from the unchecked form. |
| 4 · Service | Ben opts in but reports heater trouble. Try similar new wording like “The shower is broken”. | Review the issue first. No invitation, offers or automatic transmission. |
| 5 · Personalisation | Use Ellie, Alex’s quiet room request, then an unfamiliar message. | Only explicitly mentioned details or seeded facts carry over. Unrecognised input has a neutral fallback. No guaranteed room. |
| 6 · State | Edit Ellie’s message, change perk, view another guest and return. | The right draft and single current benefit survive per note. Save moves only this item to Reviewed. Reopening retains the reply. |
| 7 · Local recovery | Cancel then confirm reset, simulate invalid stored data or unavailable storage. | Cancel changes nothing. Confirm restores four samples and removes demo edits. Other keys survive. A storage failure gives clear recovery or temporary-mode feedback. |

## In the actual browser

1. **New note.** Start clean. Open Guest view. Try a blank note, then unchecked feedback. Try a fresh note with opt-in and an invalid email. Uncheck and verify details clear. With an example email submit Alex’s quiet-room request after changing August to October. Double-click once and reload. Confirm one new entry, exact October wording, no leftover August suggestion. Verify the guest confirmation in a single tab and the live update in a second same-origin owner tab.
2. **Permission.** Mia’s entry has no invitation control. Ben’s entry goes to problem review. Sam gets no promised saving. Try direct navigation and the back button. A person should never see another guest’s data inside their reply preview. The demo role switch is local navigation and provides no access control.
3. **Money.** Select Ellie and exercise all three options. The −$20 comparison explains the loss in words. The amount in the editor and the perk visible to the guest must agree. No commission figures in the guest message.
4. **Edit and preview.** Type a unique sentence, open preview, open Check dates with Jo and return. Verify copy survives, a blank reply is blocked, and Save reply has a visible confirmation after refresh. No emails, bookings or outbound requests. Try markup-like notes such as <b>Thanks</b> and see literal text.
5. **Rehearsal.** Clear the open list, inspect its empty state, reopen a reviewed note, then reset twice. No stale notes or counts. No dead buttons or console errors. Check storage and clipboard failures where those features are used.
6. **Visual and keyboard review.** Check 1440×900, 1280×720, 390×844 and 320px width. Use keyboard only for a full path and check focus, errors, zoom and long words. Inspect all three screens against the [reference board](design/board.html). Record the actual viewport, fixes and any gaps. Save clean app screenshots. Reference images are design intent only.

## Demo rehearsal once built

- **0–15 seconds.** Open Mia. This family found Jo through the booking site and declined follow-up. Show why Jo keeps that source of discovery.
- **15–35 seconds.** Enter a new guest note using the fictional example and opt in. Return to Jo’s list to prove the new words arrived.
- **35–60 seconds.** Open Ellie’s existing note. Select 25% off, see the loss, then switch to no perk. Show why Jo can help with the actual request.
- **60–90 seconds.** Edit a sentence, preview the invitation, open the simulated contact step and save the reply. Explain what would have to be measured to know whether the guest switched. Reset for the next run.

The prototype is ready when the working journey, negative cases and reset have been exercised. Report anything still unverified. Real conversion, paid adoption, real-world permission handling, cross-device transfer and live sending are outside this check.
