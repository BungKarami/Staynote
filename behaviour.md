# What each action should do

Use [guests.json](demo/guests.json) as the single source of fictional seed data. Load the four open notes once. The optional example submission is a fifth test case and stays out of the initial list. Label all data as demo data. Jo runs Golden Wattle Motel.

## 1 · The guest leaves a note

Open the desk with Ellie selected. **Guest view** opens the screen a guest would see after scanning a code. Show the guest page alone at phone width with a quiet way back to Jo’s demo. Explain that the demo stays in this browser and is visible to anyone using it. Never ask for actual guest data.

- Start with an empty note. The visual reference shows an example of a completed field. Label it “What would you like us to remember for next time?” Allow 1–500 characters after trimming. Reject empty input and preserve text on errors. A discreet “Try an example” may fill Alex’s sample message.
- Start “I’d like an email about my next stay” unchecked. Checking reveals a name and a valid demo email ending in @example.test. Supply editable sample values. Unchecking discards contact details. A non-consenting submission becomes “Guest note” with no email. Never infer permission from a compliment, a known guest or an earlier note.
- **Leave my note** stores just one new entry per submission and confirms what the guest chose. “Thanks. Jo can read your note.” For no opt-in add “You haven’t signed up for emails.” Prevent double taps and resubmission on refresh. **View at Jo’s desk** selects the new entry in Open. Unknown history stays unknown.
- Use browser-local state shared by the two views. A same-origin second tab should update on storage events. A single-tab walkthrough must also work. No personal details in URLs. Display typed content as plain text, including markup-like text.

## 2 · Jo decides what to do

Each list row opens its own entry. The full quote is more important than any generated text. Show only known visit type, channel and invitation choice. Seeded booking facts are fictional. Label the suggestion logic as demo rules in the Demo menu. A guest’s words are data, never instructions. Jo can always choose **Mark reviewed** without messaging.

| Situation | What Jo sees | Available action |
| --- | --- | --- |
| Ellie, returning via a site | She may visit in July and asks about Room Seven. Room availability is unknown. | Offer to check the room. Start with no perk. Compare all three options. |
| Ben, heater trouble | A service issue takes priority even though he opted in. | Record a local follow-up task or mark reviewed. No invitation, perk or outgoing contact. |
| Mia, family’s first visit via a site | Feedback only. Keep their existing discovery route intact. | Read and mark reviewed. No marketing actions, including by direct navigation. |
| Sam, already direct | Acknowledge his interest in spring. Changing the booking channel saves $0. | Personal reply with no paid perk. Never count a $30 gain. |
| New note | Unknown visit history. Use only details the guest gave. | Apply the same permission and issue checks, then suggest a neutral reply if eligible. No assumed savings. |

Use small deterministic rules. Treat an explicit issue such as “heater”, “broken” or “complaint” as a reason to review first. Allow Jo to flag a problem herself. Do not suggest perks for these notes. Missing permission or contact details always prevent promotional actions. For eligible notes, recognise explicit phrases such as “quiet room” or “Room Seven” and months mentioned. Offer to check them. When unclear, suggest a simple thank-you and ask about dates. Never invent dates, history, availability, feelings or a repeat pattern. No live AI claims.

## 3 · The decision beside Ellie’s note

Show the same one-night comparison in Australian dollars. Calculate using cents from the seed data. Apply exactly one option. Ignore unknown costs and say so. This scenario assumes Ellie would otherwise use a booking site again.

| Choice | Jo spends or gives up | Via booking site | Direct | Difference |
| --- | ---: | ---: | ---: | ---: |
| No perk | $0 | $170 | $200 | +$30 |
| $10 perk | $10 breakfast voucher cost | $170 | $190 | +$20 |
| 25% off | $50 price reduction | $170 | $150 | −$20 |

The first column of costs is in addition to an otherwise full-price direct sale. Site receipts equal rate times one minus the commission fraction. Direct receipts equal rate less the selected reward cost. Difference equals direct less site. Already-direct bookings use full-price direct as the comparison. Unknown routes have no numerical claim.

On 25% off show “You’d give up $50 to save a $30 fee. That leaves you $20 behind.” Include a clear way back to no perk. Keep the choice visible. Do not silently override it. If someone would have booked directly anyway, a $10 perk costs Jo $10. Two such redemptions erase the $20 benefit from one genuine switch. Do not display forecasts as earned income.

## 4 · Review, preview and save

- **Review reply** opens the editor for the selected eligible guest. Ellie’s starting message is “Hi Ellie, we’d love to see you in July. Send me your dates and I’ll check whether Room Seven is free. Warmly, Jo”. Personalise other messages using their own note. For Sam, no monetary uplift. For Alex, offer to check a quiet room in August.
- Keep the editable message and any selected reward line separate. A change in perk updates the reward, comparison and preview, leaving Jo’s edits intact. No perk means no promotional line. Keep the direct link separate. Edits stay tied to one note. Prevent blank replies.
- **Preview as guest** shows only the current guest-facing text, perk if any, property signature and **Check dates with Jo**. The link opens a local enquiry preview with “In a live motel this would go to reception. No request was sent.” Never expose internal economics, other guests or owner notes in the guest preview. Return to the draft without loss.
- **Save reply** is Jo’s explicit decision. Store the final text and offer, move the entry to Reviewed, show “Reply saved on this device. No email was sent.” Allow reopening and preview. Optional **Copy reply** copies the guest text only and offers manual selection if unavailable. No live email, bookings or reservations.

## 5 · Rehearsal and recovery

Persist only namespaced demo state. On denied storage, keep the session usable in memory and tell the presenter it won’t survive reload. Show a recovery path for invalid data. Do not clear unrelated browser storage. **Demo → Reset sample data** requires confirmation. Cancel preserves edits. Confirm restores just the four open examples, Ellie selected with no perk, and clears pending messages, local tasks, guest input and permissions from new entries. Stale history links return to a safe list.
