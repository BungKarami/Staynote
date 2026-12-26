# Staynote

Ellie wants Room Seven again. Should Jo offer a discount or simply offer to check the room?

Staynote is a hackathon prototype for independent motel owners. A guest can leave a checkout note and choose whether to hear back. Jo can then deal with a problem, respect a request for no email, or write a personal invitation. The desk shows what each offer would cost.

![Jo compares the $170 booking-site payout with a $150 discounted direct stay.](screenshots/16-projector-loss.png)

## Start locally

Use Node.js 22 and a modern browser. The app runs without a package install or build step.

```sh
git clone https://github.com/BungKarami/Staynote.git
cd Staynote
node server.mjs
```

Open [Jo’s desk](http://127.0.0.1:4177/). Keep the terminal open. Press `Ctrl+C` to stop. If you downloaded a ZIP, extract it, open the folder containing `server.mjs` and run `node server.mjs` there.

## Try the whole journey

1. Open **Guest view**, select **Try an example**, opt in to email and choose **Leave my note**. Select **View at Jo’s desk** to see Alex’s request.
2. Open **Ellie Hart**. Compare **25% off** with **No perk**. A $50 discount exceeds the $30 site fee by $20. The full $30 is only saved if Ellie actually switches to direct at full price, before other costs.
3. Choose **Review reply**, edit the wording, select **Preview as guest**, then return to the reply and save it. Look under **Reviewed**.
4. To clear local changes, open **Demo → Reset sample data** and confirm. The original four guest notes return.

Use fictional details only. Both views share one browser’s local storage. Suggestions use rules. Email, date enquiries and bookings are simulated. No information is sent to the motel.

## Make a change

With write access, create a branch from `main`. Otherwise fork the repository and clone your fork. Keep each change focused, run the checks below and open a pull request against `BungKarami/Staynote` on `main`. Include the steps you tried and a screenshot for visual changes.

```sh
node --test "tests/*.test.mjs"
```

| Where to start | What to find |
| --- | --- |
| [Product brief](PRD-Staynote.md) · [Behaviour](behaviour.md) | The guest scenarios, consent decisions and offer calculations |
| [Application guide](app/README.md) · [Rules](app/rules.mjs) · [Sample guests](demo/guests.json) | The code, decision logic and editable examples |
| [Checks](tests.md) · [Verification](VERIFICATION.md) | Browser walkthroughs, optional browser tests and the original test results |
| [Demo guide](DEMO.md) · [Screenshots](screenshots/README.md) · [Design notes](design/README.md) | The 83-second demo and the visual references |

After cloning, open `screenshots/index.html` directly in a browser to browse all 16 screenshots offline.
