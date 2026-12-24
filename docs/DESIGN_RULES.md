# Forq UI rules (unslop)

Henry's 10 UI rules (24 Dec 2026, from @gkurttech's "How to unslop your UI"), applied to Forq's public pages and demo kitchen. Every round that touches UI checks these before opening a PR.

1. **No coloured left borders.** No accent bar on the left of a card, row, callout or note. Use spacing, weight, a neutral border or a plain background. The borrowed-price note in `ShoppingListRow.jsx` lost its amber left bar in Round 18.
2. **Delete extra text.** Cut eyebrows above headings, subtitles that repeat the heading, helper lines that repeat the label, and "please note" filler. The landing hero, `/demo`, `/pricing` and the demo walkthrough card carry only what helps someone act.
3. **Never nest modals.** One layer: inline expansion, popover, sheet or page. The privacy disclosure expands inside the Settings sheet (`SettingsPanel.jsx`) instead of opening a second dialog on top of it.
4. **Write plain copy.** Short, concrete words. No jargon, no marketing voice, no "seamlessly", "effortlessly", "unlock", "supercharge", no exclamation marks. Say what the thing does and what happens next.
5. **Critique it, then delete more.** After a copy pass, read the screen like a picky designer and remove what does not earn its place.
6. **Badges are for exceptions.** Status pills only for the unusual state (a price warning, "Need it", "Past the week's cap"). Normal rows are plain text.
7. **No layout shift.** The launch shell mirrors the real header, cards and nav so nothing jumps when the app hydrates; `FoodArt` is inline SVG; no async images.
8. **Make the full row clickable.** A list row is one target: the shopping list row ticks from its tick button and supports swipe; the pricing FAQ rows are `<details>`/`<summary>`; no repeated "View" buttons.
9. **Study real apps.** Pricing follows the two-card + FAQ pattern (Stripe-style); settings follow a single hub with grouped sections (Linear-style); the demo page is one column with one primary action.
10. **Use one skeleton.** `.skeleton` in `src/index.css` is the one in-app loading style (App, LogCapture, PantryCapture, PlanGenerator, RecipeGenerator). The pre-hydration launch shell is a layout placeholder, not a second loading style.

`tests/unslop-rules.test.js` locks the fixes above.
