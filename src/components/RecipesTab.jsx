import { useEffect, useMemo, useState } from 'react';
import {
  FolderOpen, Heart, Inbox, Link2, Plus, Search, SlidersHorizontal, Sparkles,
  Trash2, UtensilsCrossed, X,
} from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { cx, formatCookTime, gbp } from '../lib/utils.js';
import { allRecipes, DISCOVER_FILTERS, filterRecipes } from '../data/recipes.js';
import { DIET_PATTERNS } from '../data/goals.js';
import { missingFrom, searchRecipes } from '../lib/recipe-tools.js';
import { searchAndSortRecipes } from '../lib/recipe-search.js';
import { ALL_RECIPES, recipesInFolder } from '../lib/recipe-folders.js';
import { Section, Card, Chip, Pill, Sheet } from './ui.jsx';
import PrimaryAction from './PrimaryAction.jsx';
import RecipeGenerator from './RecipeGenerator.jsx';
import RecipeImport from './RecipeImport.jsx';
import TasteGame from './TasteGame.jsx';
import SharedImport from './SharedImport.jsx';
import RecipeFilterSheet from './RecipeFilterSheet.jsx';
import RecipeFolders from './RecipeFolders.jsx';
import { cookHistoryById, lastMadeLabel } from '../lib/recipe-journal.js';

const PAGE = 24;

export default function RecipesTab({ openRecipe }) {
  const app = useApp();
  const [filter, setFilter] = useState('Dinner');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('relevance');
  const [tagFilter, setTagFilter] = useState('');
  const [view, setView] = useState('library'); // library · mine · favourites
  const [sheet, setSheet] = useState(null); // filters · generate · shared · taste
  const [filters, setFilters] = useState({ diets: [], maxTime: null, include: [], exclude: [], maxMissing: null });
  const [collectionId, setCollectionId] = useState('');
  const [collectionName, setCollectionName] = useState('');
  const [folderId, setFolderId] = useState(ALL_RECIPES);

  // Stable identity per pantry change, so the search memo below doesn't re-run.
  const pantryNames = useMemo(() => app.pantry.map((p) => p.name), [app.pantry]);
  const made = useMemo(() => cookHistoryById(app.cooked, app.day), [app.cooked, app.day]);
  const active = filters.diets.length + filters.include.length + filters.exclude.length
    + (filters.maxTime ? 1 : 0) + (filters.maxMissing !== null ? 1 : 0);

  const selectedCollection = app.recipeCollections.find((collection) => collection.id === collectionId)
    || app.recipeCollections[0]
    || null;

  // Granular deps on purpose: `app` changes identity on every store update.
  /* eslint-disable react-hooks/exhaustive-deps */
  const pool = useMemo(() => {
    if (view === 'mine') return app.myRecipes;
    if (view === 'favourites') return allRecipes().filter((r) => app.favourites.includes(r.id));
    // Folders file anything you have saved, book recipe or your own, so the
    // shelf they filter is the whole library rather than just "Mine".
    if (view === 'folders') return recipesInFolder(allRecipes(), app.recipeFolders, folderId);
    if (view === 'collections') {
      if (!selectedCollection) return [];
      const ids = new Set(selectedCollection.recipeIds);
      return allRecipes().filter((recipe) => ids.has(recipe.id));
    }
    return query.trim() ? allRecipes() : filterRecipes(filter);
  }, [view, filter, query, app.myRecipes, app.favourites, app.recipeFolders, folderId, selectedCollection]);

  // Central engine: allergens, religious rules, diet patterns and household
  // diets cut the pool before anything else runs. A blocked recipe is never a
  // search result, however you got here.
  const safePool = useMemo(
    () => (app.rankRecipes ? app.rankRecipes(pool) : pool),
    [pool, app.rankRecipes, app.suitabilityCtx],
  );
  const blocked = pool.length - safePool.length;

  const recipes = useMemo(
    () => searchAndSortRecipes(searchRecipes(safePool, {
      // query is applied once by searchAndSortRecipes, which tokenizes and
      // matches across fields; searchRecipes needs an exact substring.
      query: '',
      have: pantryNames,
      suitabilityCtx: app.suitabilityCtx,
      ...filters,
    }), { query, sort, history: made }).filter((recipe) => !tagFilter || recipe.tags.includes(tagFilter)),
    [safePool, query, filters, pantryNames, app.suitabilityCtx, sort, tagFilter, made],
  );
  /* eslint-enable react-hooks/exhaustive-deps */

  const [shown, setShown] = useState(PAGE);
  useEffect(() => setShown(PAGE), [query, filters, view, filter, folderId]);
  const visible = recipes.slice(0, shown);

  const blockedLine = blocked > 0
    ? `${blocked} recipe${blocked === 1 ? '' : 's'} hidden by your allergies, diets and rules.`
    : null;

  const emptyLine = view === 'mine'
    ? 'Nothing here yet — generate a dish from your pantry, import one from a link, or paste in a code someone sent you.'
    : view === 'favourites'
      ? 'No favourites yet. Tap the heart on any recipe and it lands here.'
      : view === 'folders'
        ? 'Nothing filed here yet. Open a recipe and put it in a folder.'
      : view === 'collections'
        ? selectedCollection
          ? 'This collection is empty. Add recipes from any recipe page.'
          : 'Create a collection for recipes you want to keep together.'
      : 'Try another filter or search term.';

  return (
    <div className="pb-6">
      <div className="hero-gradient px-5 pt-1 pb-3">
        <div className="mt-3 flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--faint)' }} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search recipes, cuisines, ingredients…"
              aria-label="Search recipes"
              className="w-full rounded-xl border py-3 pl-9 pr-3 text-[0.9375rem] font-semibold outline-none focus:ring-2"
              style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--ink)', '--tw-ring-color': 'var(--accent-soft)' }}
            />
          </div>
          <button
            onClick={() => setSheet('filters')}
            aria-label="Filters"
            className="press relative flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-xl border"
            style={{ background: 'var(--card)', borderColor: active ? 'var(--accent)' : 'var(--line)', color: active ? 'var(--accent)' : 'var(--muted)' }}
          >
            <SlidersHorizontal size={17} />
            {active > 0 && (
              <span
                className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full text-[0.75rem] font-extrabold"
                style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
              >
                {active}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="mt-4 px-5 flex gap-2 overflow-x-auto no-scrollbar">
        {[['library', `Library (${allRecipes().length})`], ['mine', `Mine (${app.myRecipes.length})`], ['favourites', `Favourites (${app.favourites.length})`], ['folders', `Folders (${app.recipeFolders.length})`], ['collections', `Collections (${app.recipeCollections.length})`]]
          .map(([key, label]) => (
            <Chip key={key} active={view === key} onClick={() => setView(key)}>{label}</Chip>
          ))}
      </div>

      <details className="mt-3 px-5">
        <summary
          className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-x-3 rounded-xl border px-4 py-3 text-[0.8125rem] font-extrabold"
          style={{ borderColor: 'var(--line)', background: 'var(--card)' }}
        >
          More recipe tools
          <span className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>Taste, import and create</span>
        </summary>
      <div className="mt-3">
        <button
          onClick={() => setSheet('taste')}
          className="press relative w-full overflow-hidden rounded-xl px-4 py-3 text-left"
          style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
        >
          <span className="relative z-10 flex flex-wrap items-center gap-3">
            <span
              className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full"
              style={{ background: 'color-mix(in srgb, var(--on-accent) 15%, transparent)' }}
            >
              <Heart size={19} fill="currentColor" />
            </span>
            <span className="min-w-0 flex-1 basis-16">
              <span className="block text-[0.9375rem] font-black">Taste match</span>
              <span className="block text-[0.75rem] font-bold opacity-80">
                Swipe recipes to tune your AI plans
                {Object.keys(app.tasteRatings).length ? ` · ${Object.keys(app.tasteRatings).length} rated` : ''}
              </span>
            </span>
            <Sparkles size={18} className="ml-auto shrink-0" />
          </span>
        </button>
      </div>

      {app.householdAccess.recipes ? (
      <div className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(min(100%,5.5rem),1fr))] gap-2">
        <button
          onClick={() => setSheet('import')}
          className="press rounded-xl border py-2.5 px-1 text-[0.75rem] font-extrabold"
          style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}
        >
          <span className="inline-flex items-center gap-1"><Link2 size={13} className="shrink-0" /> Link, photo or paste</span>
        </button>
        <button
          onClick={() => setSheet('generate')}
          className="press rounded-xl border py-2.5 px-1 text-[0.75rem] font-extrabold"
          style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}
        >
          <span className="inline-flex items-center gap-1"><Sparkles size={13} className="shrink-0" /> Invent a recipe</span>
        </button>
        <button
          onClick={() => setSheet('shared')}
          className="press rounded-xl border py-2.5 px-1 text-[0.75rem] font-extrabold"
          style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}
        >
          <span className="inline-flex items-center gap-1"><Inbox size={13} className="shrink-0" /> Add a shared one</span>
        </button>
      </div>
      ) : (
        <div className="mt-3 px-5">
          <Card className="!p-3">
            <p className="text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
              Recipe saving is off for {app.activeMember?.name}. Browsing and cooking still work.
            </p>
          </Card>
        </div>
      )}
      </details>

      {view === 'folders' && app.householdAccess.recipes && (
        <Section className="mt-3">
          <RecipeFolders recipes={allRecipes()} selected={folderId} onSelect={setFolderId} />
        </Section>
      )}

      {view === 'collections' && app.householdAccess.recipes && (
        <Section className="mt-3">
          <Card>
            <p className="flex items-center gap-2 text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>
              <FolderOpen size={14} /> Recipe collections
            </p>
            <div className="mt-2 flex gap-2">
              <input
                value={collectionName}
                onChange={(event) => setCollectionName(event.target.value)}
                aria-label="Collection name"
                placeholder="e.g. Batch cooking"
                maxLength={40}
                className="min-w-0 flex-1 rounded-xl border px-3 py-2 text-[0.8125rem] font-semibold outline-none"
                style={{ background: 'var(--card-2)', borderColor: 'var(--line)', color: 'var(--ink)' }}
              />
              <button
                onClick={() => {
                  app.createRecipeCollection(collectionName);
                  setCollectionName('');
                }}
                disabled={collectionName.trim().length < 2}
                className="press rounded-xl px-3 py-2 text-[0.8125rem] font-extrabold disabled:opacity-40"
                style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
              >
                Create
              </button>
            </div>
            {app.recipeCollections.length > 0 && (
              <div className="mt-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
                {app.recipeCollections.map((collection) => (
                  <Chip
                    key={collection.id}
                    active={selectedCollection?.id === collection.id}
                    onClick={() => setCollectionId(collection.id)}
                  >
                    {collection.name} ({collection.recipeIds.length})
                  </Chip>
                ))}
                {selectedCollection && (
                  <button
                    onClick={() => {
                      app.removeRecipeCollection(selectedCollection.id);
                      setCollectionId('');
                    }}
                    aria-label={`Delete ${selectedCollection.name} collection`}
                    className="press shrink-0 p-1"
                    style={{ color: 'var(--faint)' }}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            )}
          </Card>
        </Section>
      )}

      {view === 'library' && !query && (
        <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar px-5">
          {DISCOVER_FILTERS.map((f) => (
            <Chip key={f} active={filter === f} onClick={() => setFilter(f)}>{f}</Chip>
          ))}
        </div>
      )}

      <Section className="mt-4">
        <div className="mb-3 min-w-0">
          <p className="min-w-0 text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
            {recipes.length} recipe{recipes.length === 1 ? '' : 's'}
            {/* Named, so this count and the Library tab's total read as the part and the whole. */}
            {view === 'library' && !query.trim() && filter && ` in ${filter}`}
            {filters.maxMissing === 0 && ' you can cook right now'}
            {filters.maxTime && ` in ${filters.maxTime} minutes or less`}
            {filters.diets.length > 0 && ` · ${filters.diets.join(', ')}`}
            {blockedLine && <span style={{ color: 'var(--faint)' }}> · {blockedLine}</span>}
          </p>
          <div className="mt-2 grid grid-cols-[repeat(auto-fit,minmax(min(9rem,100%),1fr))] gap-2 sm:flex sm:items-center">
          <select value={tagFilter} onChange={(event) => setTagFilter(event.target.value)} aria-label="Filter recipe tags" className="w-full min-w-0 rounded-xl border px-2 py-2 text-[0.75rem] font-bold sm:w-auto sm:max-w-[140px]" style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--ink)' }}>
            <option value="">All tags</option>
            {['high-protein', 'high-fibre', 'quick', 'budget', 'healthy', 'meal-prep', 'freezer', 'reheatable', 'vegan', 'vegetarian', 'one-pot', 'family', 'comfort'].map((tag) => <option key={tag} value={tag}>{tag.replace('-', ' ')}</option>)}
          </select>
          <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort recipes" className="w-full min-w-0 rounded-xl border px-2 py-2 text-[0.75rem] font-bold sm:w-auto" style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--ink)' }}>
            <option value="relevance">Sort: relevant</option>
            <option value="time">Fastest</option>
            <option value="protein">Most protein</option>
            <option value="calories">Fewest calories</option>
            <option value="health">Health score</option>
            <option value="cost">Lowest cost</option>
            <option value="often">Cooked most</option>
            <option value="stale">Not made lately</option>
          </select>
          </div>
        </div>
        {recipes.length === 0 ? (
          <Card className="text-center py-10">
            <UtensilsCrossed size={30} className="mx-auto mb-2" style={{ color: 'var(--faint)' }} />
            <p className="font-bold">Nothing matches</p>
            <p className="text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>{emptyLine}</p>
          </Card>
        ) : (
          <div className="recipe-grid grid gap-3 items-start">
            {visible.map((r) => {
              const fav = app.favourites.includes(r.id);
              const total = r.ingredients?.length || 0;
              const short = missingFrom(r, pantryNames).length;
              const have = Math.max(0, total - short);
              const allIn = total > 0 && short === 0;
              const fit = app.suitabilityFor?.(r);
              const meta = [
                r.cuisine,
                formatCookTime(r.time),
                `${r.nutritionStatus === 'estimated-from-ingredients' ? '≈' : ''}${r.kcal} kcal`,
                `${r.protein}g protein`,
              ].filter(Boolean).join(' · ');
              return (
                <Card key={r.id} className="relative !p-0">
                  <button
                    type="button"
                    onClick={() => openRecipe(r)}
                    aria-label={`Open ${r.name}`}
                    className="press flex h-full w-full flex-col text-left"
                  >
                      <div className="px-3 pb-2.5 pt-3 pr-[36px]">
                        <p className="font-bold text-[0.9375rem] leading-tight line-clamp-2 hyphens-auto wrap-anywhere">{r.name}</p>
                        <p className="mt-1 text-[0.75rem] font-semibold hyphens-auto wrap-anywhere" style={{ color: 'var(--muted)' }}>{meta}</p>
                        {(Boolean(r.generated || r.shared) || fit?.warnings?.length > 0) && (
                          <p className="mt-1.5">
                            {r.generated ? <Pill tone="accent"><Sparkles size={11} /> yours</Pill>
                              : r.shared ? <Pill tone="accent">shared</Pill>
                                : <Pill tone="warn">check</Pill>}
                          </p>
                        )}
                      </div>
                      <div className="mt-auto space-y-1 border-t px-3 py-2" style={{ borderColor: 'var(--line)' }}>
                        {total > 0 && (
                          <p className="ticket-row text-[0.75rem] font-semibold">
                            <span style={{ color: 'var(--muted)' }}>You have</span>
                            <span className="ticket-leader" aria-hidden="true" />
                            <span className="ticket-value" style={{ color: allIn ? 'var(--good-deep)' : 'var(--ink)' }}>
                              {allIn ? `all ${total}` : `${have} of ${total}`}
                            </span>
                          </p>
                        )}
                        {Number(r.costPerServing) > 0 ? (
                          <p className="ticket-row text-[0.75rem] font-semibold">
                            <span style={{ color: 'var(--muted)' }}>Per serving</span>
                            <span className="ticket-leader" aria-hidden="true" />
                            <span className="ticket-value" style={{ color: 'var(--ink)' }}>{gbp(r.costPerServing, { always: true })}</span>
                          </p>
                        ) : (
                          <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>Cost estimate unavailable</p>
                        )}
                        {(app.recipeRatings[r.id] || made.get(r.id)) && (
                          <p className="text-[0.75rem] font-bold">
                            {app.recipeRatings[r.id] && <span style={{ color: 'var(--warn)' }}>★ {app.recipeRatings[r.id]}/5</span>}
                            {app.recipeRatings[r.id] && made.get(r.id) && ' · '}
                            {made.get(r.id) && <span style={{ color: 'var(--muted)' }}>{lastMadeLabel(made.get(r.id))}</span>}
                          </p>
                        )}
                      </div>
                  </button>
                  {app.householdAccess.recipes && (
                    <button
                      type="button"
                      onClick={() => app.toggleFavourite(r.id)}
                      aria-label={fav ? 'Unfavourite' : 'Favourite'}
                      aria-pressed={fav}
                      className={cx(
                        'tap press favourite-button absolute top-[8px] right-[8px] z-10 flex h-[24px] w-[24px] items-center justify-center rounded-full border',
                        fav && 'is-favourite',
                      )}
                      style={{
                        background: fav ? 'var(--danger-soft)' : 'var(--card)',
                        borderColor: fav ? 'var(--danger)' : 'var(--line)',
                        color: fav ? 'var(--danger)' : 'var(--faint)',
                      }}
                    >
                      <Heart
                        key={fav ? 'favourite' : 'not-favourite'}
                        className={fav ? 'favourite-heart' : undefined}
                        size={15}
                        fill={fav ? 'currentColor' : 'none'}
                      />
                    </button>
                  )}
                </Card>
              );
            })}
          </div>
        )}

        {shown < recipes.length && (
          <button
            onClick={() => setShown((n) => n + PAGE)}
            className="press mt-3 w-full rounded-xl border py-3 text-[0.9375rem] font-extrabold"
            style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}
          >
            Show {Math.min(PAGE, recipes.length - shown)} more
            <span className="ml-1.5 font-bold" style={{ color: 'var(--faint)' }}>
              {shown} of {recipes.length}
            </span>
          </button>
        )}
      </Section>

      <Sheet open={sheet === 'filters'} onClose={() => setSheet(null)} title="Filters">
        <RecipeFilterSheet filters={filters} setFilters={setFilters} onClose={() => setSheet(null)} results={recipes.length} />
      </Sheet>
      <Sheet open={sheet === 'generate'} onClose={() => setSheet(null)} title="Invent a recipe">
        <RecipeGenerator openRecipe={(r) => { setSheet(null); openRecipe(r); }} />
      </Sheet>
      <Sheet open={sheet === 'import'} onClose={() => setSheet(null)} title="Import a recipe">
        <RecipeImport onDone={() => { setSheet(null); setView('mine'); }} />
      </Sheet>
      <Sheet open={sheet === 'shared'} onClose={() => setSheet(null)} title="A recipe someone sent you">
        <SharedImport onDone={() => { setSheet(null); setView('mine'); }} />
      </Sheet>
      <Sheet open={sheet === 'taste'} onClose={() => setSheet(null)} title="Taste match" full>
        <TasteGame />
      </Sheet>

      {recipes.length === 0 ? (
        <PrimaryAction
          label="Clear the filters"
          onClick={() => { setFilters({ diets: [], maxTime: null, include: [], exclude: [], maxMissing: null }); setQuery(''); }}
        />
      ) : app.pantry.length > 0 && filters.maxMissing !== 0 ? (
        <PrimaryAction label="Show what I can cook now" onClick={() => setFilters((f) => ({ ...f, maxMissing: 0 }))} />
      ) : (
        <PrimaryAction
          label="Surprise me"
          hint={`1 of ${recipes.length}`}
          onClick={() => openRecipe(recipes[Math.floor(Math.random() * recipes.length)])}
        />
      )}
    </div>
  );
}
