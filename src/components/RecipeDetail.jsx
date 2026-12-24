import { useMemo, useState } from 'react';
import {
  CalendarPlus, ChartColumn, Check, ChefHat, ChevronLeft, ExternalLink, Flame, Heart, FolderPlus, Slice, Star, Timer as TimerIcon, Trash2,
} from 'lucide-react';
import { useApp } from '../lib/store.jsx';
import { gbp, cx } from '../lib/utils.js';
import { MEAL_SLOTS } from '../data/plan.js';
import { addDays } from '../lib/kitchen.js';
import { explainPantryShortfall } from '../lib/pantry-intelligence.js';
import { pantryReadForRecipeIngredient, shoppingItemsForRecipe } from '../lib/recipe-shopping.js';
import {
  applySwap, dislikeSwapsFor, makeItFit, makeItFitGoal, nutritionConfidence, safeExternalUrl, scaleRecipe,
} from '../lib/recipe-tools.js';
import { explainRecommendation } from '../lib/recommend.js';
import { Card, Ring, Pill, Chip } from './ui.jsx';
import { RecipeFolderPicker } from './RecipeFolders.jsx';
import RecipeIngredients from './RecipeIngredients.jsx';
import { Glyph } from './icons.jsx';
import RecommendationExplanation from './RecommendationExplanation.jsx';
import RecipeJournal from './RecipeJournal.jsx';
import { metricRecipe } from '../lib/recipe-metric.js';
import CookMode from './CookMode.jsx';
import {
  ConflictPills, NutritionBreakdown, ServingsControl, SharePanel, SwapPanel, VariantBanner,
} from './RecipeTools.jsx';

const fmtTime = (mins) => (mins >= 60 ? `${Math.round(mins / 60)} h` : `${mins} min`);

/** The next fortnight, so scheduling a dish never needs a date picker. */
const scheduleDays = (today) =>
  Array.from({ length: 14 }, (_, i) => {
    const date = addDays(today, i);
    const label = i === 0 ? 'Today' : i === 1 ? 'Tomorrow'
      : new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' });
    return { date, label };
  });

export default function RecipeDetail({ recipe: original, onClose, goTab, startCooking = false, recommendationId = null }) {
  const app = useApp();
  const [cooking, setCooking] = useState(startCooking);
  const [addedMissingKey, setAddedMissingKey] = useState('');
  const [scheduling, setScheduling] = useState(false);
  const [when, setWhen] = useState({ date: app.day, slot: original.meal || 'dinner' });
  const [scheduled, setScheduled] = useState(null);
  const [variant, setVariant] = useState(null); // the dish after your swaps
  const [servings, setServings] = useState(original.servings || 1);
  const [showNutrition, setShowNutrition] = useState(false);
  const [saved, setSaved] = useState(false);
  const [collectionName, setCollectionName] = useState('');

  const base = variant || original;
  const recipe = useMemo(() => scaleRecipe(base, servings), [base, servings]);
  // US cups/oz/°F shown in metric on request; `shown` is only what is displayed, printed or sent.
  const [metric, setMetric] = useState(false);
  const metricView = useMemo(() => metricRecipe(recipe), [recipe]);
  const shown = metric && metricView.changed ? metricView.recipe : recipe;
  const videoUrl = safeExternalUrl(recipe.video);
  const sourceUrl = safeExternalUrl(recipe.source);
  const fav = app.favourites.includes(recipe.id);
  const isMine = app.myRecipes.some((r) => r.id === original.id);
  const rating = app.recipeRatings[original.id] || 0;
  const nutrition = nutritionConfidence(recipe);
  const dislikeSwaps = useMemo(() => dislikeSwapsFor(base, app.prefs?.dislikes || []), [base, app.prefs?.dislikes]);

  // What you have is read from actual pantry evidence, including aliases and
  // quantities. Several rows of the same ingredient are summed before a
  // recipe is called covered.
  const pantryRead = (ing) => pantryReadForRecipeIngredient(ing.qtyAsWritten ? { ...ing, qty: ing.qtyAsWritten } : ing, app.pantry, {
    today: app.day,
    learnedAliases: app.aliasMemory || {},
  });
  const has = (ing) => pantryRead(ing).sufficient;
  const missing = recipe.ingredients.filter((i) => !has(i));
  const havePantry = recipe.ingredients.length - missing.length;
  const missingKey = missing.map(({ name, qty }) => `${name}:${qty}`).join('|');
  const addedMissing = Boolean(addedMissingKey && addedMissingKey === missingKey);
  const canShop = app.householdAccess.shopping;
  const detailExplanation = useMemo(() => {
    const month = Number(String(app.day).slice(5, 7)) || new Date().getMonth() + 1;
    const availability = {};
    for (const b of app.calendarBusy || []) availability[b.date] = { busy: true, date: b.date, dayName: new Date(`${b.date}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'long' }) };
    return explainRecommendation(recipe, {
      pantry: app.pantry,
      today: app.day,
      date: when.date,
      availability,
      people: recipe.servings,
      budget: 2.5,
      month,
      taste: app.tasteProfile,
    });
  }, [recipe, app.pantry, app.day, when.date, app.calendarBusy, app.tasteProfile]);

  const swap = ({ diet, goal, ingredient, option }) => {
    setVariant((v) => {
      const base = v || original;
      if (diet) return makeItFit(base, diet);
      if (goal) return makeItFitGoal(base, goal);
      return applySwap(base, ingredient, option);
    });
    setSaved(false);
  };

  const save = () => {
    app.saveRecipe({ ...base, servings: original.servings || 1 });
    setSaved(true);
  };
  const addMissing = () => {
    if (!canShop) return;
    if (addedMissing) {
      onClose?.();
      goTab?.('shop');
      return;
    }
    app.addToList(shoppingItemsForRecipe(recipe, app.pantry, {
      today: app.day,
      learnedAliases: app.aliasMemory || {},
    }));
    setAddedMissingKey(missingKey);
  };

  const reviewPlan = () => {
    onClose?.();
    goTab?.('plan', { date: when.date });
  };

  if (cooking) {
    return <CookMode recipe={recipe} onExit={() => setCooking(false)} onClose={onClose} recommendationId={recommendationId} />;
  }

  return (
    <div className="pb-8">
      {/* Menu-slip header (docs/DESIGN.md): the dish leads. The old 224px art
          banner was a centred glyph on a grey field, so the name sat below the
          fold on a phone while saying nothing. Back and favourite now sit in a
          plain row above the same ticket working-out the recipe cards show. */}
      <div className="flex items-center justify-between px-5 pt-4">
        <button
          onClick={onClose}
          aria-label="Close"
          className="tap press flex h-9 w-9 items-center justify-center rounded-full border"
          style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--ink)' }}
        >
          <ChevronLeft size={18} strokeWidth={2.4} />
        </button>
        <button
          onClick={() => app.toggleFavourite(recipe.id)}
          aria-label={fav ? 'Unfavourite' : 'Favourite'}
          aria-pressed={fav}
          className={cx(
            'tap press favourite-button flex h-8 w-8 items-center justify-center rounded-full border',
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
            size={16}
            fill={fav ? 'currentColor' : 'none'}
          />
        </button>
      </div>

      <div className="px-5 mt-3 space-y-4">
        <Card className="">
          <div className="flex items-start justify-between gap-2">
            <h1 className="text-[1.25rem] font-extrabold leading-tight">{recipe.name}</h1>
            <Pill tone="accent">{nutrition.kind === 'estimated' ? '≈' : ''}{recipe.kcal} kcal</Pill>
          </div>
          <p className="mt-1 text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
            {recipe.cuisine} · serves {recipe.servings}
          </p>
          {/* The menu-slip working-out, in the header card: what you already
              have and what a serving costs, before any scrolling. Same wording
              and honest missing-cost line as the recipe cards. */}
          <div className="mt-3 space-y-1 border-t pt-3" style={{ borderColor: 'var(--line)' }}>
            {recipe.ingredients.length > 0 && (
              <p className="ticket-row text-[0.8125rem] font-semibold">
                <span style={{ color: 'var(--muted)' }}>You have</span>
                <span className="ticket-leader" aria-hidden="true" />
                <span className="ticket-value" style={{ color: havePantry === recipe.ingredients.length ? 'var(--good-deep)' : 'var(--ink)' }}>
                  {havePantry === recipe.ingredients.length ? `all ${recipe.ingredients.length}` : `${havePantry} of ${recipe.ingredients.length}`}
                </span>
              </p>
            )}
            {Number(recipe.costPerServing) > 0 ? (
              <p className="ticket-row text-[0.8125rem] font-semibold">
                <span style={{ color: 'var(--muted)' }}>Per serving</span>
                <span className="ticket-leader" aria-hidden="true" />
                <span className="ticket-value" style={{ color: 'var(--ink)' }}>{gbp(recipe.costPerServing, { always: true })}</span>
              </p>
            ) : (
              <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>Cost estimate unavailable</p>
            )}
          </div>
          {recipe.sharedBy && (
            <p className="mt-1 text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>
              Shared with you by {recipe.sharedBy}.
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <Pill tone="muted"><ChefHat size={12} /> {recipe.difficulty}</Pill>
            <Pill tone="muted"><Slice size={12} /> Prep {fmtTime(recipe.prep)}</Pill>
            <Pill tone="muted"><Flame size={12} /> Cook {fmtTime(recipe.time)}</Pill>
            {recipe.tags.slice(0, 2).map((t) => <Pill key={t} tone="faint">{t}</Pill>)}
          </div>
          {app.householdAccess.recipes && (
            <div className="mt-3 pt-3 border-t flex items-center justify-between gap-3" style={{ borderColor: 'var(--line)' }}>
              <p className="text-[0.8125rem] font-bold">{rating ? `Your rating: ${rating}/5` : 'Not rated yet'}</p>
              <div className="flex gap-1" aria-label="Your recipe rating">
                {[1, 2, 3, 4, 5].map((score) => (
                  <button
                    key={score}
                    onClick={() => app.rateRecipe(original.id, score)}
                    aria-label={`Rate ${score} star${score === 1 ? '' : 's'}`}
                    className="tap press p-0.5"
                    style={{ color: score <= rating ? 'var(--warn)' : 'var(--faint)' }}
                  >
                    <Star size={17} fill={score <= rating ? 'currentColor' : 'none'} />
                  </button>
                ))}
              </div>
            </div>
          )}
          <RecipeJournal app={app} recipeId={original.id} />
          <div className="mt-2"><ConflictPills recipe={recipe} diets={app.planDiets} /></div>
          <Card className="mt-3 !p-3" style={{ background: 'var(--card-2)' }}>
            <p className="text-[0.75rem] font-bold mb-2" style={{ color: 'var(--faint)' }}>Why this fits your kitchen tonight</p>
            <RecommendationExplanation explanation={detailExplanation} compact />
          </Card>
          {videoUrl && (
            <a
              href={videoUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="press mt-3 inline-flex items-center gap-1.5 text-[0.8125rem] font-extrabold"
              style={{ color: 'var(--accent)' }}
            >
              <ExternalLink size={14} /> Watch the original
            </a>
          )}
          {sourceUrl && !videoUrl && (
            <a
              href={sourceUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="press mt-3 inline-flex items-center gap-1.5 text-[0.8125rem] font-extrabold"
              style={{ color: 'var(--accent)' }}
            >
              <ExternalLink size={14} /> Open original recipe
            </a>
          )}
          {isMine && (recipe.imported || recipe.source) && (
            <p className="mt-2 text-[0.75rem] font-semibold" style={{ color: 'var(--faint)' }}>
              Imported {recipe.importedAt ? new Date(recipe.importedAt).toLocaleDateString('en-GB') : ''}
              {recipe.confidence === 'partial' ? ' · parsed partially — check ingredients and method' : ' · parsed from the source'}
              {recipe.provenance?.author ? ` · by ${recipe.provenance.author}` : ''}
              {recipe.provenance?.datePublished ? ` · published ${recipe.provenance.datePublished}` : ''}
              {recipe.unread?.length ? ` · ${recipe.unread.length} line${recipe.unread.length === 1 ? '' : 's'} unread` : ''}
            </p>
          )}
          {isMine && (
            <button
              onClick={() => { app.removeRecipe(original.id); onClose(); }}
              className="press mt-3 inline-flex items-center gap-1.5 text-[0.8125rem] font-extrabold"
              style={{ color: 'var(--muted)' }}
            >
              <Trash2 size={13} /> Remove from my recipes
            </button>
          )}
        </Card>

        {app.householdAccess.recipes && (
          <Card className="space-y-4">
            <RecipeFolderPicker recipeId={original.id} />
            <div className="border-t pt-3" style={{ borderColor: 'var(--line)' }}>
            <p className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>Collections</p>
            {app.recipeCollections.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {app.recipeCollections.map((collection) => {
                  const included = collection.recipeIds.includes(original.id);
                  return (
                    <button
                      key={collection.id}
                      onClick={() => app.toggleRecipeCollection(collection.id, original.id)}
                      aria-label={`${included ? 'Remove from' : 'Add to'} ${collection.name}`}
                      className="press"
                    >
                      <Pill tone={included ? 'good' : 'muted'}>
                        {included && <Check size={11} strokeWidth={3} />} {collection.name}
                      </Pill>
                    </button>
                  );
                })}
              </div>
            )}
            <div className="mt-3 flex gap-2">
              <input
                value={collectionName}
                onChange={(event) => setCollectionName(event.target.value)}
                aria-label="New collection name"
                placeholder="Weeknight favourites"
                maxLength={40}
                className="min-w-0 flex-1 rounded-xl border px-3 py-2 text-[0.8125rem] font-semibold outline-none"
                style={{ background: 'var(--card-2)', borderColor: 'var(--line)', color: 'var(--ink)' }}
              />
              <button
                onClick={() => {
                  app.createRecipeCollection(collectionName, original.id);
                  setCollectionName('');
                }}
                disabled={collectionName.trim().length < 2}
                className="press shrink-0 rounded-xl px-3 py-2 text-[0.8125rem] font-extrabold disabled:opacity-40"
                style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
              >
                <span className="inline-flex items-center gap-1.5"><FolderPlus size={14} /> Create collection</span>
              </button>
            </div>
            </div>
          </Card>
        )}

        {(variant || recipe.generated || recipe.shared) && (
          <VariantBanner
            recipe={variant || recipe}
            onReset={variant ? () => { setVariant(null); setSaved(false); } : null}
            onSave={save}
            saved={saved || (!variant && isMine)}
          />
        )}

        {/* Nutrition per serving, with the full breakdown a tap away */}
        <Card className="">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>Per serving</p>
            <button
              onClick={() => setShowNutrition((v) => !v)}
              className="press text-[0.8125rem] font-extrabold inline-flex items-center gap-1.5"
              style={{ color: 'var(--accent)' }}
            >
              <ChartColumn size={13} /> {showNutrition ? 'Hide breakdown' : 'Full breakdown'}
            </button>
          </div>
          <div className="flex justify-between">
            <Ring value={recipe.kcal} max={800} size={68} color="var(--nutrition-kcal)" label={recipe.kcal} sub="kcal" name="Calories per serving" />
            <Ring value={recipe.protein} max={50} size={68} color="var(--nutrition-protein)" label={`${recipe.protein}g`} sub="protein" name="Protein per serving" />
            <Ring value={recipe.carbs} max={90} size={68} color="var(--nutrition-carbs)" label={`${recipe.carbs}g`} sub="carbs" name="Carbs per serving" />
            <Ring value={recipe.fat} max={40} size={68} color="var(--nutrition-fat)" label={`${recipe.fat}g`} sub="fat" name="Fat per serving" />
          </div>
          <p className="mt-3 text-[0.75rem] font-semibold" style={{ color: 'var(--faint)' }}>
            {nutrition.label}
          </p>
          {/* Receipt-ticket score rows (docs/DESIGN.md): the same three
              scores, worked out like a receipt instead of three boxes. */}
          <div className="mt-4 space-y-1.5">
            {[
              ['Health', recipe.healthScore, '💚'],
              ['Protein', recipe.proteinScore, '💪'],
              ['Planet', recipe.envScore, '🌍'],
            ].map(([label, score, glyph]) => (
              <p key={label} className="ticket-row text-[0.9375rem] font-bold">
                <span className="inline-flex items-center gap-1.5">
                  <Glyph e={glyph} size={14} style={{ color: 'var(--muted)' }} /> {label} score
                </span>
                <span className="ticket-leader" aria-hidden="true" />
                <span className="ticket-value font-extrabold">{score}</span>
              </p>
            ))}
          </div>
          {showNutrition && (
            <div className="mt-4 pt-4 border-t" style={{ borderColor: 'var(--line)' }}>
              <NutritionBreakdown recipe={recipe} />
            </div>
          )}
        </Card>

        <RecipeIngredients
          app={app}
          recipe={shown}
          original={original}
          servings={servings}
          metric={metricView.changed ? { on: metric, toggle: () => setMetric((v) => !v) } : null}
          setServings={setServings}
          missing={missing}
          havePantry={havePantry}
          has={has}
          pantryRead={pantryRead}
          addedMissingKey={addedMissingKey}
          missingKey={missingKey}
          addMissing={addMissing}
          dislikeSwaps={dislikeSwaps}
          onSwapDislike={(ingredient, option) => setVariant((v) => applySwap(v || original, ingredient, option))}
        />

        <SwapPanel recipe={base} onSwap={swap} />

        {/* Put it in the plan on a chosen day */}
        <Card className="">
          <button
            onClick={() => setScheduling((v) => !v)}
            className="press flex w-full items-center justify-between"
          >
            <p className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>Schedule</p>
            <span className="text-[0.8125rem] font-extrabold inline-flex items-center gap-1.5" style={{ color: 'var(--accent)' }}>
              <CalendarPlus size={14} /> {scheduling ? 'Close' : 'Add to my plan'}
            </span>
          </button>
          {scheduled && !scheduling && (
            <div className="mt-2 flex items-center justify-between gap-3">
              <p className="text-[0.8125rem] font-semibold" style={{ color: 'var(--good)' }}>Planned for {scheduled}.</p>
              <button
                onClick={reviewPlan}
                className="press shrink-0 rounded-xl border px-3 py-2 text-[0.75rem] font-extrabold"
                style={{ borderColor: 'var(--line)', color: 'var(--accent)' }}
              >
                Review meal plan
              </button>
            </div>
          )}
          {scheduling && (
            <div className="mt-3 space-y-3">
              <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4">
                {scheduleDays(app.day).map(({ date, label }) => (
                  <Chip key={date} active={when.date === date} onClick={() => setWhen((w) => ({ ...w, date }))}>
                    {label}
                  </Chip>
                ))}
              </div>
              <div className="flex gap-2">
                {MEAL_SLOTS.map(({ key, label }) => (
                  <Chip key={key} active={when.slot === key} onClick={() => setWhen((w) => ({ ...w, slot: key }))}>
                    {label}
                  </Chip>
                ))}
              </div>
              <button
                onClick={() => {
                  // A variant has to exist in your recipes before a plan can point at it.
                  if (variant && !saved) { app.saveRecipe({ ...base, servings: original.servings || 1 }); setSaved(true); }
                  app.setPlanSlot(when.date, when.slot, base.id);
                  setScheduled(`${when.slot} on ${new Date(`${when.date}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}`);
                  setScheduling(false);
                }}
                className="press w-full rounded-xl py-3 text-[0.9375rem] font-extrabold"
                style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
              >
                Put it in the plan
              </button>
            </div>
          )}
        </Card>

        {/* Steps preview */}
        <Card className="">
          <p className="text-[0.75rem] font-bold mb-3" style={{ color: 'var(--faint)' }}>
            Method · {recipe.steps.length} steps
          </p>
          <ol className="space-y-2.5">
            {shown.steps.map((s, i) => (
              <li key={i} className="flex gap-3 text-[0.9375rem]">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[0.75rem] font-extrabold" style={{ background: 'var(--accent-soft)', color: 'var(--accent-deep)' }}>
                  {i + 1}
                </span>
                <span className="font-medium leading-snug" style={{ color: 'var(--muted)' }}>
                  {s.text}{' '}
                  {s.timerMins ? (
                    <b className="inline-flex items-center gap-1" style={{ color: 'var(--accent)' }}>
                      <TimerIcon size={12} /> {fmtTime(s.timerMins)}
                    </b>
                  ) : null}
                </span>
              </li>
            ))}
          </ol>
        </Card>

        <SharePanel recipe={shown} noteFor={original.id} />

        <button
          onClick={() => setCooking(true)}
          className="press w-full rounded-xl py-4 text-[1rem] font-extrabold"
          style={{ background: 'var(--accent)', color: 'var(--on-accent)', boxShadow: 'var(--shadow-lg)' }}
        >
          <span className="inline-flex items-center gap-2">
            <ChefHat size={18} />
            {app.cookProgress?.recipeId === recipe.id && Number(app.cookProgress.step) > 0
              ? `Resume cooking · step ${Number(app.cookProgress.step) + 1} of ${recipe.steps.length}`
              : 'Start cooking mode'}
          </span>
        </button>
      </div>
    </div>
  );
}
