# Staynote | Room Seven

**Fahri and Diane · Live prototype guide**

Open [Jo’s desk](http://127.0.0.1:4177/). Use a single browser tab on the presentation laptop. All people, booking facts and figures are fictional.

## Start and reset

For a backup laptop, extract the entire demo ZIP first. Start in the folder containing `Staynote` and use the first command below. The backup needs Node and a modern browser. It starts with fictional examples because the browser’s local notes do not travel in the ZIP.

1. In **Hackathon Practice**, open PowerShell and run `node Staynote/server.mjs`. From inside **Staynote** use `node server.mjs`. Leave the window open. Node 22 was tested. There is no installation or build step.
2. Open [http://127.0.0.1:4177/](http://127.0.0.1:4177/) in Chrome. Use the same address and browser profile throughout. Full screen at 1280 × 720 or larger gives the comparison room to breathe.
3. Choose **Demo → Reset sample data → Reset sample data**. Check **Open 4**, **Reviewed 0**, **Ellie Hart**, **No perk** and **+$30**. Reset clears the local demo across tabs. Cancel keeps the current work.
4. To restart, stop this server with **Ctrl+C** in its terminal, run the same command, then reload the link. If the port is already busy, check the link before starting another copy. The server has no guest records. Restarting it preserves the browser’s saved notes.

## An 83-second walkthrough

One person can drive the whole route. If you split it, hand the story to the second speaker when Ellie appears and keep the same person on the mouse.

| Time | On screen | Suggested words |
| --- | --- | --- |
| 0–14 s | Select **Mia Park**. Point to **First visit** and **Feedback only**. | “Two bookings can cost Jo the same $30 fee. Mia’s family found the motel through the site. That fee brought them here, and Mia didn’t ask for an email.” |
| 14–35 s | **Guest view → Try an example**. Tick the email box. Keep the sample contact, select **Leave my note → View at Jo’s desk**. | “Alex would like a quiet room in August and opts in. Here are Alex’s exact words at Jo’s desk. We don’t know how Alex booked, so there’s no savings claim.” |
| 35–55 s | Select **Ellie Hart**, then **25% off**. Pause on **−$20**, then select **No perk**. | “Ellie already knows Jo. She wants Room Seven. A $50 discount to avoid a $30 fee puts Jo $20 behind. If Ellie switches at full price, Jo keeps $30 more before other costs.” |
| 55–67 s | **Review reply**. Insert “preferred ” before “dates”. Select **Preview as guest**. | “Jo can offer to check the room. She hasn’t promised it. Ellie sees a personal reply and a way to ask about dates.” |
| 67–83 s | **Check dates with Jo → Back to invitation → Back to reply → Save reply**. Point to the confirmation, then reset. | “Nothing was sent. To know if this worked, compare what Jo keeps per eligible guest across all channels against normal follow-up. Include people who never return.” |

## If the judges ask

- **What if the guest has a problem?** Ben opted in, but his heater needs attention. **Record follow-up** saves a local task. **Mark reviewed** and **Reopen note** let Jo move work between lists.
- **Why avoid a blanket perk?** Sam already books direct, so a switch saves $0. A $10 breakfast voucher on a real switch leaves $20. Two vouchers used by guests who would have booked direct anyway consume that entire gain.
- **What would count as proof?** Randomly offer eligible guests usual handling or a personal invitation. Compare net receipts per eligible guest over the same period, including zeroes, fees, rewards, refunds and other costs. Watch total nights, first-time bookings and staff time. A click alone cannot prove a switch.

## If something goes wrong

- If the desk is still opening after two seconds, check the server and click **Reload Staynote**. If the sample data failed to load, choose **Try again**.
- On a narrow screen, choose a name in **Guest notes**. Use **Back to note** and **Guest notes** to return. Scroll down for the offer and reply controls.
- If you see **Temporary demo**, use one tab and avoid reload. Work in that mode disappears on reload. A temporary reset only affects that tab. For unreadable data, choose the temporary option to leave it untouched or confirm the sample reset to rebuild the demo.
- If another tab changed the note, check the updated words and perk before continuing. Use a single editor during the presentation.
- If projection fails, the [offline screenshot index](screenshots/index.html) contains the same sequence. [Verification](VERIFICATION.md) records what was checked.

**Keep the boundary clear.** Guest view stands in for a checkout code. It shares this browser’s data with Jo’s desk. Anyone with access to the browser can change roles. Use fictional details only. Suggestions use simple rules, and Jo decides what to save. No live AI, email, reservation, reception request, external service or cross-device transfer occurs.
