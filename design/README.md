# Staynote visual direction

Open the [visual board](board.html). Review [the guest note](guest.svg), [Jo’s desk](desk.svg) and [the editor](reply.svg) at full size. Each screen is a visual reference. Build live text, controls and states. The [motel illustration](../assets/motel.svg) is the reusable production artwork for the prototype. All four SVGs hold their original raster data offline. Keep images local and avoid reading their encoded text into chat.

## A postcard for the guest, a correspondence desk for Jo

The guest should feel like someone at reception asked a thoughtful question. Jo should see the guest’s own words before any recommendation. Keep the number 7 on a brass key tag as a small signature across both experiences. Draw it with simple local SVG paths. Give it one consistent angle and size it down in navigation. The property name belongs to the motel. Staynote is the tool.

| Element | Direction |
| --- | --- |
| Ink and primary action | Deep bottle green #073F37 with warm white text. Darkest type #0E2928. |
| Canvas | Paper #FFFCF7 with fine stone dividers #D7CEC0. Avoid shadows on every section. |
| Active states | Wattle #FFD46D with dark ink for the chosen option. Pale eucalyptus #E0EEE4 and a green left edge for the selected note. |
| Warnings | Rust #993B27 with a signed dollar amount and a sentence. Colour alone never carries the result. |
| Typography | Georgia or a similar local serif for names, quotes and property identity. Segoe UI or system sans for controls and labels. Tabular numbers for amounts. |
| Scale | Desktop name 48–56px, quote 28–36px, subhead 28–32px. Mobile title 34–40px. Body 16–18px, supporting copy at least 14px. Adjust for text scaling. |
| Rhythm | 8px spacing steps. 20–24px phone padding, 32–48px desktop. Quiet 8–12px radii. Visible focus ring, 44px minimum touch targets. |

## Layout and motion

- **Guest.** Use the motel illustration edge to edge at 2:1. Preserve the tree, doors and sign. Constrain the whole form to about 480px on a laptop. Place the property name and key above the heading. One visible form, one main button. The guest illustration shows an example note. Start the real form empty.
- **Desk.** At 1440px the header is roughly 76px high, the list about a third of the width and the selected note occupies the remaining sheet. Keep the current name, original words, suggested action, comparison and Review reply easy to scan. At 1280×720 tighten vertical spacing before shrinking type. Let the page scroll naturally when needed.
- **Small screens.** Under about 800px, move from list to detail to editor with an obvious back action and preserved selection. Keep Guest view and Demo accessible. Narrow layouts may stack receipt lines and actions. The guest page never shows the other notes.
- **Reply and preview.** Keep the selected guest anchored during editing. Preview borrows the postcard styling with a smaller illustration and a short invitation. The guest confirmation and empty inbox need only one clear next action. Use 120–180ms state transitions and respect reduced motion.
- **Accessibility.** Use real labels, native radio groups or equivalently accessible choices, headings, keyboard-operable controls, visible errors and announced save feedback. Restore focus on returning from preview. No hover-only actions.

## References and what to borrow

- [The Sunseeker’s facilities](https://thesunseeker.com.au/pages/facilities) gives practical details such as opening hours their own line. Put the one-night assumption next to the numbers.
- [Motel Molly’s local guide](https://motelmolly.com.au/local-area/) gives guests specific local reasons to explore. Write a specific invitation about Room Seven instead of a generic marketing message.
- [Front’s archive workflow](https://help.front.com/en/articles/2350) lets a user clear work and find it later. Keep Open and Reviewed reversible.

The screen designs and motel art are original concepts for the exercise. External pages are optional reading. Do not import their images, brand marks or text.
