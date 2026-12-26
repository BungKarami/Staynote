# How the local demo works

See the [presenter guide](../DEMO.md) to run the demo. The [product brief](../PRD-Staynote.md), [behaviour](../behaviour.md) and [test plan](../tests.md) describe the intended experience. The [verification report](../VERIFICATION.md), [build checklist](PROGRESS.md) and [offline images](../screenshots/index.html) record the result.

## Architecture

[server.mjs](../server.mjs) binds to 127.0.0.1 on port 4177. It serves an explicit list of application files, [motel artwork](../assets/motel.svg) and [fictional data](../demo/guests.json) via GET or HEAD. It exposes no write endpoint. Native browser modules and [CSS](style.css) need no build step.

[main.mjs](main.mjs) handles navigation, focus and events. [model.mjs](model.mjs) validates stored records, checks routes and keeps each guest’s draft, saved copy, offer, status and task separate. URLs use a sample number or random ID. [ui.mjs](ui.mjs) escapes interpolated text, including textarea contents. [rules.mjs](rules.mjs) contains the deterministic phrase checks, invitation eligibility and one-night calculations.

## Views, permissions and effects

The two views share a browser profile. There are no accounts, roles enforced by a server, protected links, database or access policies. Anyone with the browser can switch to Jo’s desk. The following rules control the demo’s interactions.

| View and action | Checks and effect |
| --- | --- |
| [Guest form](guest.mjs) → submit | Validate 1–500 trimmed characters. For invitations require an explicit opt-in, a fictional name and an address at example.test. Unchecking or a recognised written refusal removes contact details. Insert one open note per submission ID. History and channel remain unknown. |
| [Jo’s desk](desk.mjs) → decide | Service issues and flags take priority. Missing permission blocks invitations. Jo can record or undo a local follow-up, review without messaging or reopen. Only an eligible returning site guest can compare paid offers. |
| [Editor](reply.mjs) → preview | Each change updates the draft. The selected benefit stays separate from Jo’s words. Recheck eligibility when opening links. A blank reply cannot be saved or previewed. Only the invitation, benefit if any, property identity, navigation and simulated contact appear to the guest. |
| Editor → save | Snapshot the final text and offer, clear the draft and move only that note to Reviewed. Reopening allows further edits. The enquiry page never contacts reception. |
| Demo → reset | Confirm before replacing the demo with four open samples. Change the session ID to invalidate old navigation and queued edits. Cancel leaves work intact. |

## Storage, configuration and limits

- [storage.mjs](storage.mjs) keeps a starting snapshot under `staynote:golden-wattle:demo:v1`. Each changed note gets its own key under `:record:<session>:<id>` within that namespace. A late update for one guest cannot replace another guest’s record. Confirming reset replaces the snapshot and removes this demo’s records.
- Storage events update other tabs at the same origin. Web Locks coordinate changes where available. If a selected record changes elsewhere, recheck it before acting. Use one editor. The app does not merge simultaneous edits to the same message.
- This is shared, readable demo storage. Use only invented details. Denied access or a failed write switches to temporary tab memory. Reload loses those changes. An unreadable dataset offers temporary use or a confirmed reset.
- The rate, commission, offers, property details, seed records and Alex’s example come from the local JSON. Use **Reset sample data** after changing seed records. The one-night comparison is conditional and excludes other costs. No performance forecasts are stored.
- The app reads no environment variables or credentials. There are no secret values to rotate. There is no live AI, scheduled work, tracking, email service, reservation system, public route or external integration.
- Only app resources are served. This file, test code, screenshots, working documents and design references stay outside the server’s allowed paths.
