# Inspicado and competitor review — 15 Dec 2026

Coverage record for the Inspicado deep review and the wider competitor
brief that followed it. Forq's own position first, then every app
examined, what was actually seen, how Forq compares (checked against
code, not assumed), and what was implemented, rejected or parked.

## The space

Forq's promise (docs/PRODUCT.md): "Tell Forq what you are eating; it
works out what to buy; it helps you waste less." One household loop:
plan meals, buy exactly what you need (list minus pantry and
leftovers), waste less. Local-first PWA, no account required, demo
sandbox outside the real store. Supporting jobs: recipes and cook
mode, pantry, budget/receipts, nutrition diary, household, reminders.

Search scope: Inspicado category browse for Food & Drink (107 apps
listed; the logged-out preview renders the first 24), homepage and
category search terms (meal planner, grocery list, pantry, food
diary, nutrition, onboarding), and named probes for Paprika, Mealime,
AnyList, SuperCook, Bring!, Instacart, Too Good To Go, No Waste,
Samsung Food and Tasty. Named probes returned no Inspicado app page
in the preview (app search sits behind Inspicado's login), so those
apps were reviewed on official sites and store listings instead and
are marked partial below. Inspicado preview screens were inspected
directly for the apps marked reviewed; full libraries need an
Inspicado login, which was not used.

## Reviewed directly on Inspicado (nine app previews and one video)

| App | Category | Source | What was seen |
|---|---|---|---|
| [Recime](https://inspicado.com/apps/1593779280/recime) | Direct | Inspicado screens | 16 onboarding screens: welcome, goals multi-select, cooking frequency, "import from anywhere" share preview, add-first-recipe choices, progress bar with back |
| [MyFitnessPal](https://inspicado.com/apps/341232718/myfitnesspal) | Adjacent (diary) | Inspicado screens | Welcome carousel, sign-up gate with privacy notice, segmented progress, name question, goals with ticked checkboxes |
| [Yazio](https://inspicado.com/apps/946099227/yazio) | Adjacent (diary) | Inspicado screens | Welcome, user-count claims, main-goal rows with disabled-until-chosen Next |
| [NYT Cooking](https://inspicado.com/apps/911422904/nyt-cooking) | Alternative (recipes) | Inspicado screens | Subscription wall first: trial terms and prices stated before the pay button |
| [Epicurious](https://inspicado.com/apps/312101965/epicurious) | Alternative (recipes) | Inspicado screens | Trial wall with a quiet "Skip for now", then plan choices with prices |
| [Kitchen Stories](https://inspicado.com/apps/com.ajnsnewmedia.kitchenstories/kitchen-stories) | Alternative (recipes) | Inspicado screens | Inspiration home, latest recipes, five-tab bar with centre Create, sign-up for features |
| [Crouton](https://inspicado.com/apps/1461650987/crouton) | Direct (recipe organiser) | Inspicado screens | Recipe library with search over recipes and ingredients, dismissible "add recipes from anywhere" prompt, meal-plan week with "No recipes" empty days |
| [SideChef](https://inspicado.com/apps/com.sidechef.sidechef/sidechef) | Alternative | Inspicado screens | Splash ("Shop ingredients for any recipe"), onboarding carousel with visual preference tiles |
| [OLIO](https://inspicado.com/apps/com.olioex.android/olio) | Adjacent (sharing) | Inspicado screens | Sign-up wall, community pledge (communication, time, posts, inclusive) before joining |
| [PotTo](https://inspicado.com/ugc/tt-7654996077086510349) | Direct | Inspicado UGC page | Creator video scenes: onboarding (store, people, budget, cuisine, restrictions, appliances) to weekly plan, list, recipe macros, photo logging. Video and Inspicado's scene notes, not app screens |
| [Amazon Shopping](https://inspicado.com/apps/com.amazon.mShop.android.shopping/amazon-shopping) | Listed only | Inspicado index | App page exists; screens were not inspected in this pass |

## Partially reviewed (official site or store listing, vendor claims)

| App | Category | Source | Notes |
|---|---|---|---|
| [Paprika](https://www.paprikaapp.com/) | Direct | Official site | Recipe capture everywhere, hands-free cook mode, aisle-or-recipe lists, pantry grouped by expiry month and barcode add, reusable menus, week-to-list. Premium gates sync, multiple lists, scanning and nutrition |
| [AnyList](https://www.anylist.com/) | Direct/alternative | Official site | Shared real-time lists, suggestions while typing, category grouping, item photos, recipe import, meal calendar to list, Siri add |
| [Mealime](https://www.mealime.com/guides/guide-to-meal-planning) | Direct | Guide and store listing (site root returned 402 to a direct fetch) | Deep personalisation (diets, allergies, dislikes, budget per serving), pantry-first recommended plans, sold-as-pack quantities, print list, grocery delivery partners. |
| [SuperCook](https://apps.apple.com/us/app/supercook-recipe-by-ingredient/id1477747816) | Alternative (pantry-first) | Store listings | Pantry-first recipe matching ("only recipes you can make now"), voice pantry entry, exclude and one-ingredient-short filters, automatic re-ranking when stock changes |
| [Bring!](https://www.getbring.com/en/features) | Alternative (list) | Official site | Multiple lists, shelf-order categories, urgency labels, item photos and details, retailer brochures to list, loyalty cards, tiles-or-list display |
| [NoWaste](https://www.nowasteapp.com/home/) | Adjacent (inventory) | Official site | Fridge/freezer/pantry lists per location, barcode/photo/receipt capture with a suggested expiration date filled in, expiry calendar and reminders, waste statistics, CSV and free-text import |

## Not obtained in this pass

Inspicado has no preview page reachable without login for Paprika,
Mealime, AnyList, SuperCook, Bring!, Instacart, Too Good To Go,
Samsung Food or Tasty, so those were not screen-reviewed there.
The wider pass below reached those four products through public documentation or listings. Nothing here claims the whole category was covered.

## Comparison: where Forq already stands (code-checked)

- **First recipe fast.** Recime offers four concrete starter recipes
  plus Skip; Forq's starter picker does the same job with suitability
  filtering and a live first-list preview. Already covered, arguably
  stronger (reasons shown per dish).
- **Import with preview.** Recime and Paprika import from anywhere;
  Forq imports pasted text, links, photos and page JSON-LD, previews
  matches per ingredient, keeps the source link, and pauses logging
  when nothing matched. Already covered on web; native share support would need platform-specific testing.
- **Pantry-first recipes.** SuperCook's core idea exists in Forq as
  the can-cook-now filter and missing-count filters in Recipes, plus
  pantry coverage on every recipe. Voice pantry entry is the gap;
  Forq has voice for food logging and shopping, not yet for pantry
  capture. Parked below.
- **Lists by aisle, learned order.** Bring! and AnyList group by
  category; Forq groups by aisle and learns your walking order per
  shop from tick order. Covered. Paprika's by-recipe grouping is the
  one view Forq does not offer; its list rows already remember their
  source meals, so it is implementable later without new data.
- **Expiry grouping.** Paprika groups by expiry month; NoWaste adds
  a calendar and reminders. Forq buckets by urgency and counts
  undated items, with reminder presets. The missing piece was the
  ability to find all undated rows and add the printed date directly.
- **Empty states.** Crouton's meal plan says "No recipes"; Forq says
  "Nothing planned — tap to choose". Forq is already ahead here.
- **Trust copy.** NYT states trial price and cancel terms beside the
  button; MyFitnessPal states data collection beside sign-up. Forq's
  demo landing ("nothing is saved or counted") and local-first privacy
  copy already follow that pattern.

## Implemented from this review

1. **Pack dates.** The NoWaste and Paprika comparison led to a missing-date filter, direct entry, validation, correction and removal. The early guessing approach was dropped.
2. **Ticked selected state on chips** (`src/components/ui.jsx`).
   Inspired by MyFitnessPal's ticked goal rows. Selection was fill-only
   colour before; active chips now also carry a check glyph.
3. **Dish names and repeat dates wrap instead of truncating**
   (CookTab, CookTwiceCard). Inspired by the full-width labelled rows
   in Recime/MyFitnessPal onboarding; found by screenshot at 390px
   ("Coconut Chic…", dates cut mid-word).
4. **Desktop search/quick-add moved into the sidebar**
   (`src/index.css`). Inspired by Recime/Crouton keeping global add in
   their tab chrome; the buttons previously floated over the first
   column of cards on desktop.

## Rejected or parked

- **Invented proof**: "10+ million cooks", "92% of users", "85 million
  happy users", "Join 5 million neighbours", "halve that time".
  Forq's copy rules refuse invented numbers; none were added.
- **Paywall or sign-up before value** (NYT Cooking, Epicurious,
  MyFitnessPal, Kitchen Stories, OLIO): Forq is free and local-first;
  the demo and onboarding need no account. Rejected by design.
- **Longer onboarding quizzes** (PotTo's store/appliances questions,
  SideChef's visual preference tiles, Recime's seven-question quiz):
  parked. Forq's three steps already ask what drives the first list;
  splitting step 2 or adding preference tiles needs step analytics
  and a wiring pass into filters, not just new questions.
- **Voice pantry capture** (SuperCook): parked. Forq has voice diary
  and shopping entry; pantry voice needs its own parsing and confirm
  flow to stay honest about quantities.
- **By-recipe list grouping** (Paprika): parked, implementable. List
  rows already carry source meals; needs a grouping toggle in Shop.
- **Groceries delivery, brochure offers, loyalty cards** (Mealime,
  Bring!): parked. Each needs a retailer integration or data feed
  Forq deliberately does not fake; retailer hand-off links exist.
- **Platform extras** (Paprika's Watch/Alexa/widgets, Apple-only
  substitutions): out of scope for a web PWA; Forq substitutions are
  computed from its own tables instead.
- **Community pledge** (OLIO): not applicable. Forq has no public
  community; household and coach sharing are already scoped and
  revocable.
- **Item photos on lists** (AnyList, Bring!): parked. Forq's glyph
  system is deliberate (no photo catalogue exists to show).

## Wider pass, 15 December

Each entry below is **partially reviewed**. I read public instructions, product pages or listings, without logging in or placing orders. Each link covers the observation in its row. The Forq comparisons are design judgements, not usability measurements. Additional searches covered recipe packs, ingredient details, crossed-off items, stock dates, screen-reader lists, grocery templates, substitutions and collection windows.

| Product and role | Documented journey or evidence | Forq comparison and decision |
|---|---|---|
| [Samsung Food](https://support.samsungfood.com/hc/en-us/articles/18369342052372-Getting-Started-with-Samsung-Food-Create-and-Manage-Shopping-Lists), direct | Home cooks convert recipes into shopping lists, print them or select a grocer. | Forq already turns the week into a list. Test a printable aisle list with real shoppers before adding another export. Switching retailers requires reliable local availability. |
| [Plan to Eat](https://learn.plantoeat.com/help/add-to-and-remove-items-from-your-shopping-list), direct | A household can select a group of ingredients and assign them to another store. | Learned aisle order solves walking order. Bulk reassignment is a separate need. Check multi-store use and test that splitting a list never duplicates a shared ingredient. |
| [Sidekick](https://help.sortedfood.com/hc/en-gb/articles/4638394094482-What-do-I-get-from-Sidekick), direct | Packs connect three meals through shared ingredients on one shopping list. | Forq already plans leftovers. A useful next experiment would explain which other dish finishes a pack. Require compatible quantities and test partial packs before promising savings. |
| [OurGroceries](https://www.ourgroceries.com/user-guide), alternative | Start with lists and recipes, tap an item to move it below active items, then tap it again next trip to restore it. History survives clearing crossed-off rows. | Forq distinguishes purchases and remaining stock. Test a repeat-buy shortcut against purchase reconciliation before adding it. A second shopping trip must not double the previous spend. |
| [Tasty](https://apps.apple.com/us/app/tasty-recipes-cooking-videos/id1217456898), alternative | The listing pairs video with step-by-step cooking and recipe shopping. | Keep Cook readable with full dish titles. Video needs licensed content, captions and an offline fallback. |
| [Umami](https://www.umami.recipes/), alternative | Family recipe books and signed-in web editing with sync. | Forq already imports recipes and supports households. Check demand and edit conflicts before introducing a separate shared collection. |
| [Instacart](https://company.instacart.com/shopper-community/providing-a-more-straightforward-replacements-experience), adjacent | When an item sells out, the shopper sees replacement or refund guidance based on the buyer's preference. | Forq can suggest ingredient swaps. Refunds belong to the retailer. Test a reversible skip on a household list before adding new preference storage. |
| [Too Good To Go](https://www.toogoodtogo.com/en-gb/how-to-collect-too-good-to-go), adjacent | The buyer collects within a stated window and swipes to prove the reservation. | A time window is useful only with a known source. Forq should request the printed date. It has no reservation to prove. |
| [Grocy](https://grocy.info/changelog), adjacent | Release notes document a fix for dates displayed when tracking was disabled. | A reminder depends on the input and its meaning. Keep missing dates distinct and test removing a date without losing stock. No Grocy UI inspected. |
| [Todoist](https://www.todoist.com/templates/grocery-list), flow reference | Start from a grocery template, fill it in, then take the list to the shop. | The existing first-list preview uses actual meals. Keep that advantage over a generic template. |
| [Microsoft To Do](https://support.microsoft.com/en-us/accessibility/todo/use-a-screen-reader-to-work-with-lists-in-to-do), flow reference | Keyboard and screen-reader instructions describe retaining input focus for repeated additions. | Use labelled input and visible recovery during date entry. Test returning to the next undated item with assistive technology before adding automatic advancement. |

Whisk API documentation was a developer reference only. Mealie search did not yield a verified flow. Across all rows, states not described, particularly network failure, loading, permission changes, privacy controls, assistive technology and return visits, are unchecked. No competitor was tested end to end in a signed-in native app.

## Forq journey and priorities

1. A household can try the demo or supply preferences, choose starter meals and see the first list. Keep the account optional. The first useful result is seeing what still needs buying.
2. Week, Plan and List connect meals to shopping. The old desktop overlay could cover the next row. Search and quick add now scroll with navigation, even in a short window.
3. After purchase, the pantry knows the shopping date but may lack the pack date. The previous local draft generated dates even for ambiguous product names. This was the highest-risk finding because a guessed date could feed the same warnings as a printed one. [FSA guidance](https://www.food.gov.uk/print/pdf/node/271) distinguishes safety dates from quality dates. No shelf-life calculation is needed.
4. On return, filter for missing dates, enter a date from the pack, or cancel. A saved row leaves that filter. Clear filters to return to all stock. Corrections can change or remove the date. The existing household edit restriction remains. No account, remote lookup or data migration is required.
5. For cooking, keep tonight's dish and the repeat lunch readable. Selected filters need a second cue beyond colour. Both improvements use existing controls. No new motion or prompts for notifications.
