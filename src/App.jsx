import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle, Download, Upload,
} from 'lucide-react';
import { AppProvider, useApp } from './lib/store.jsx';
import Onboarding from './components/Onboarding.jsx';
import HomeTab from './components/HomeTab.jsx';
import ProfileTab, { PROFILE_VIEWS } from './components/ProfileTab.jsx';
import DemoWalkthrough, { DemoBanner } from './components/DemoWalkthrough.jsx';
import Toast from './components/Toast.jsx';
import { Sheet } from './components/ui.jsx';
import AppHeader from './components/AppHeader.jsx';
import GeofenceWatcher from './components/GeofenceWatcher.jsx';
import TabBar from './components/TabBar.jsx';
import { BAR_TABS, SCREENS, barIdsFor, titleFor } from './lib/screens.js';
import { cx } from './lib/utils.js';
import { downloadFile } from './lib/notify.js';
import { haptic } from './lib/haptics.js';
import { flushProductEvents, recordProductEvent } from './lib/product-analytics.js';
import { pulseForq } from './lib/pulse.js';
import { isBlockingStorageIssue } from './lib/store-persistence.js';
import { initInstallPrompt } from './lib/install.js';

export { SCREENS, titleFor };

const testScreens = globalThis.__FORQ_TEST_SCREENS__ || {};
const deferred = (testComponent, loader) => testComponent || lazy(loader);
const PlanTab = deferred(testScreens.PlanTab, () => import('./components/PlanTab.jsx'));
const LogTab = deferred(testScreens.LogTab, () => import('./components/LogTab.jsx'));
const ShopTab = deferred(testScreens.ShopTab, () => import('./components/ShopTab.jsx'));
const CookTab = deferred(testScreens.CookTab, () => import('./components/CookTab.jsx'));
const LearnTab = deferred(testScreens.LearnTab, () => import('./components/LearnTab.jsx'));
const RecipesTab = deferred(testScreens.RecipesTab, () => import('./components/RecipesTab.jsx'));
const RecipeDetail = deferred(testScreens.RecipeDetail, () => import('./components/RecipeDetail.jsx'));
const PantryView = deferred(testScreens.PantryView, () => import('./components/PantryView.jsx'));
const WeekLoop = deferred(testScreens.WeekLoop, () => import('./components/WeekLoop.jsx'));
const GuidancePanel = deferred(testScreens.GuidancePanel, () => import('./components/GuidancePanel.jsx'));
const launcherPart = (name) => deferred(testScreens[name], () => import('./components/GlobalLauncher.jsx')
  .then((module) => ({ default: module[name] })));
const CommandPalette = launcherPart('CommandPalette');
const LauncherButtons = launcherPart('LauncherButtons');
const QuickAdd = launcherPart('QuickAdd');

const ScreenFallback = () => (
  <div className="px-5 py-5" aria-hidden="true">
    <div className="skeleton h-5 w-32 rounded-full" />
    <div className="skeleton mt-4 h-36 rounded-3xl" />
    <div className="skeleton mt-3 h-24 rounded-3xl" />
  </div>
);

/**
 * Closed loop: PANTRY → PLAN → SHOP → PURCHASE → CONSUMPTION → LEFTOVERS/WASTE → LEARNING → BETTER NEXT PLAN
 *
 * Week-first navigation: This Week is the home screen — the one surface that
 * answers what to do next, what's for dinner, what to buy, what to use soon
 * and what Forq changed — with List and Plan beside it. Log and Learn are
 * contextual (see `lib/screens.js`): reachable from flows, the palette and the
 * keyboard, but not permanent residents of the bar. Pantry is a sheet
 * everywhere. Feature reduction is progressive disclosure, never deletion.
 */

function StorageRecovery() {
  const app = useApp();
  const fileRef = useRef(null);
  const [status, setStatus] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const restore = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const result = app.restoreData(await file.text());
    setStatus(result.ok ? 'Backup restored.' : result.error);
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-lg items-center px-5 py-10">
      <section className="card w-full space-y-4 p-5" aria-labelledby="recovery-title">
        <AlertTriangle size={24} style={{ color: 'var(--warn)' }} />
        <div>
          <h1 id="recovery-title" className="text-xl font-extrabold">Saved data needs attention</h1>
          <p className="mt-1 text-[0.8125rem] font-semibold leading-relaxed" style={{ color: 'var(--muted)' }}>
            {app.storageIssue.message} Download the original data first, then restore a valid Forq backup or start again.
          </p>
        </div>
        <div className="grid gap-2">
          {app.storageIssue.raw && (
            <button
              className="press rounded-xl border px-4 py-3 text-[0.8125rem] font-extrabold"
              style={{ borderColor: 'var(--line)' }}
              onClick={() => downloadFile('forq-unreadable-data.json', app.storageIssue.raw, 'application/json')}
            >
              <span className="inline-flex items-center gap-2"><Download size={15} /> Download original data</span>
            </button>
          )}
          <button
            className="press rounded-xl px-4 py-3 text-[0.8125rem] font-extrabold"
            style={{ background: 'var(--ink)', color: 'var(--bg)' }}
            onClick={() => fileRef.current?.click()}
          >
            <span className="inline-flex items-center gap-2"><Upload size={15} /> Restore a backup</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            aria-label="Restore Forq backup"
            onChange={restore}
          />
          {confirmReset && (
            <button
              className="press px-4 py-2 text-[0.75rem] font-bold"
              style={{ color: 'var(--muted)' }}
              onClick={() => setConfirmReset(false)}
            >
              Cancel
            </button>
          )}
          <button
            className="press px-4 py-2 text-[0.75rem] font-bold"
            style={{ color: 'var(--danger)' }}
            onClick={() => {
              if (!confirmReset) { setConfirmReset(true); return; }
              app.reset();
            }}
          >
            {confirmReset ? 'Confirm — erase the recoverable copy' : 'Start with an empty app'}
          </button>
        </div>
        {status && <p role="status" className="text-[0.75rem] font-semibold">{status}</p>}
      </section>
    </main>
  );
}

function Shell({ initialTab = 'home', initialShopView = 'list' }) {
  const app = useApp();
  // This Week is the home screen: the week's food, one surface.
  const [tab, setTab] = useState(initialTab);
  // Connectivity is an event: a render-time read lags the banner by a minute.
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    const stopInstallPrompt = initInstallPrompt();
    return () => { window.removeEventListener('online', update); window.removeEventListener('offline', update); stopInstallPrompt(); };
  }, []);
  // The bar is the five-tab hierarchy, minus whatever a product mode has
  // turned off. Week is never one, so there is always somewhere to be. A mode
  // that wants the diary front and centre promotes it into the bar rather than
  // adding a sixth permanent destination (see `barIdsFor`).
  const barIds = useMemo(() => {
    const preferred = app.navTabs || [];
    const candidates = barIdsFor(preferred);
    return app.visibleTabs(candidates).filter((id) => SCREENS.some((screen) => screen.id === id));
    // `navTabs` and `visibleTabs` both come from the derived state; they change
    // only when the mode or the module set does, so this recomputes when the
    // bar would actually look different.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [app.navTabs]);
  const tabs = useMemo(
    () => barIds.map((id) => SCREENS.find((screen) => screen.id === id)).filter(Boolean),
    [barIds],
  );
  // A mode turned off while standing on the screen it hides lands on Week.
  const activeTab = barIds.includes(tab) || tab === 'log' || tab === 'learn' ? tab : 'home';
  const [recipe, setRecipe] = useState(null);
  const [recipeStartCooking, setRecipeStartCooking] = useState(false);
  // The recommendation this cook session answers, when it came from the
  // tonight card — carried to the ledger event so follow-through is exact.
  const [recipeRecommendation, setRecipeRecommendation] = useState(null);
  const [pantryOpen, setPantryOpen] = useState(false);
  // The guided week loop — the sheet the plan guidance's "Run the week loop"
  // opens. `weekLoopStep` remembers which step sent you away to cook, so
  // returning from the cook screen lands back in the journey.
  const [weekLoopOpen, setWeekLoopOpen] = useState(false);
  const [weekLoopStep, setWeekLoopStep] = useState(null);
  const [guidanceOpen, setGuidanceOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileView, setProfileView] = useState(null);
  const [guidanceView, setGuidanceView] = useState('next');
  const [launcher, setLauncher] = useState(null); // search · quick
  const [notice, setNotice] = useState('');
  const [shopAdd, setShopAdd] = useState(0);
  const [shopView, setShopView] = useState(initialShopView);
  const [pantryAdd, setPantryAdd] = useState(0);
  const [pantryQuery, setPantryQuery] = useState('');
  const [planFocus, setPlanFocus] = useState(null);
  const [planItem, setPlanItem] = useState(null);
  const [tonightItem, setTonightItem] = useState(null);
  const completedGoals = useRef(null);
  const analyticsOpened = useRef(false);
  const pulseTimer = useRef(null);
  // Which logging sheet the diary should open with, when arriving from Home.
  const [logIntent, setLogIntent] = useState(null);
  const openRecipe = (r, options = null) => {
    setRecipeStartCooking(Boolean(options?.startCooking));
    setRecipeRecommendation(typeof options?.recommendationId === 'string' ? options.recommendationId : null);
    setRecipe(r);
  };
  const goLog = (intent = null) => {
    setLogIntent(intent);
    setTab('log');
    recordProductEvent('screen_viewed', { screen: 'log', intent: typeof intent === 'string' ? intent : 'shortcut' }, undefined, app);
  };
  const flash = (message) => setNotice(message);
  const undo = () => {
    const undone = app.undoLast();
    flash(undone ? 'Undid last action' : 'Nothing to undo');
    return undone;
  };
  const runCommand = (target) => {
    if (barIds.includes(target)) setTab(target);
    else if (target === 'log') setTab('log');
    else if (target === 'learn') setTab('learn');
    else if (target === 'pantry') setPantryOpen(true);
    else if (target === 'profile') setProfileOpen(true);
    else if (target === 'add-food') goLog('add');
    else if (target === 'barcode') goLog('barcode');
    else if (target === 'assistant') { setGuidanceView('ask'); setGuidanceOpen(true); }
    else if (target === 'undo') undo();
  };
  const runResult = (result) => {
    setLauncher(null);
    if (result.type === 'recipe') openRecipe(result.item);
    else if (result.type === 'pantry') { setPantryQuery(result.title); setPantryOpen(true); }
    else if (result.type === 'shopping') setTab('shop');
    else if (result.type === 'food') goLog({ sheet: 'add', query: result.title });
    else if (result.target === 'add-food' && result.query) goLog({ sheet: 'add', query: result.query });
    else runCommand(result.target);
  };
  const runQuick = (id) => {
    setLauncher(null);
    if (id === 'food') goLog('add');
    else if (id === 'shopping') { setShopAdd((value) => value + 1); setTab('shop'); }
    else if (id === 'pantry') { setPantryAdd((value) => value + 1); setPantryOpen(true); }
    else if (id === 'plan') setTab('plan');
    else if (id === 'water') app.addWaterMl(250);
    else if (id === 'assistant') { setGuidanceView('ask'); setGuidanceOpen(true); }
    else if (id === 'undo') undo();
  };
  const addQuickShopping = (name) => {
    const trimmed = name?.trim();
    if (!trimmed) return;
    app.addToList({ name: trimmed });
    setLauncher(null);
    setShopAdd((value) => value + 1);
    setTab('shop');
  };

  // Pulse: hand the host app a snapshot of the kitchen at most once a second.
  // The snapshot is numbers with dates/context, never live state — the host
  // cannot reach into Forq, it only hears what's happened here.
  useEffect(() => {
    if (!app.onboarded) return undefined;
    clearTimeout(pulseTimer.current);
    pulseTimer.current = setTimeout(() => pulseForq(app), 600);
    return () => clearTimeout(pulseTimer.current);
  });
  useEffect(() => {
    if (!app.onboarded) return undefined;
    const onKey = (event) => {
      const tag = event.target?.tagName?.toLowerCase();
      const typing = ['input', 'textarea', 'select'].includes(tag) || event.target?.isContentEditable;
      // A modal owns the keyboard: number/quick/undo shortcuts must not act on
      // the screen behind it. Ctrl+K stays a deliberate global escape hatch.
      const modalOpen = Boolean(document.querySelector('[aria-modal="true"]:not([aria-hidden="true"])'));
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setLauncher('search');
      } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z' && !typing && !modalOpen) {
        event.preventDefault();
        undo();
      } else if (!typing && !modalOpen && !event.ctrlKey && !event.metaKey && event.key.toLowerCase() === 'q') {
        setLauncher('quick');
      } else if (!typing && !modalOpen && !launcher && /^[1-9]$/.test(event.key)) {
        // Number keys mirror the bar, and the bar is the registry's answer —
        // so a mode that promotes the diary doesn't leave a shortcut pointing
        // at the wrong screen.
        const target = tabs[Number(event.key) - 1];
        if (target) setTab(target.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  useEffect(() => {
    const count = app.game.daily.filter((goal) => goal.done).length;
    if (completedGoals.current !== null && count > completedGoals.current) haptic();
    completedGoals.current = count;
  }, [app.game.daily]);

  useEffect(() => {
    if (!app.onboarded || analyticsOpened.current) return undefined;
    analyticsOpened.current = true;
    recordProductEvent('app_opened', {}, undefined, app);
    const flush = () => { flushProductEvents({ state: app }); };
    window.addEventListener('forq-product-event', flush);
    window.addEventListener('forq-analytics-consent', flush);
    window.addEventListener('online', flush);
    flush();
    return () => {
      window.removeEventListener('forq-product-event', flush);
      window.removeEventListener('forq-analytics-consent', flush);
      window.removeEventListener('online', flush);
    };
  // Intentionally keyed on the onboarded flag only: `flush` reads the latest
  // state at call time, and re-subscribing on every store update would replay
  // the app_opened event.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [app.onboarded]);

  /* Screens still ask to go to "profile" — it just isn't a tab any more, it's
     the sheet behind the avatar. Routing it here means nothing that pointed at
     it had to learn where it went. */
  const closeProfile = () => (profileView ? setProfileView(null) : setProfileOpen(false));
  // A reset drops the app back to onboarding; the sheet's sub-view must not
  // survive into the restored session.
  useEffect(() => { if (!app.onboarded) setProfileView(null); }, [app.onboarded]);
  const goTab = (id, context = null) => {
    if (id === 'profile') { setProfileView(null); return setProfileOpen(true); }
    if (id === 'plan') { setPlanFocus(context?.date || null); setPlanItem(context?.tonight ? null : (context?.item || null)); setTonightItem(context?.tonight && context?.item ? context.item : null); }
    setTab(id);
    recordProductEvent('screen_viewed', { screen: id }, undefined, app);
    window.scrollTo({ top: 0 });
  };
  // An unreadable record — or one saved by a newer Forq — stops the app in
  // front of the recovery screen instead of an empty kitchen the first
  // keystroke would write back over.
  if (isBlockingStorageIssue(app.storageIssue)) return <StorageRecovery />;

  // Nothing is pre-filled, so the first run asks for the little it needs.
  if (!app.onboarded) {
    return <Onboarding />;
  }

  return (
    <div
      className="app-shell min-h-screen"
      data-screen={activeTab}
      data-accent-mode={app.accent === 'mono' ? 'food' : 'custom'}
      style={{ background: 'var(--bg)' }}
    >
      {/* Banner and offline strip live inside the workspace: at desktop
          width .app-shell is a two-column grid (sidebar + workspace), so a
          direct child here would strand them in the sidebar column and
          stretch over the screen (docs/DESIGN.md failure log). */}
      <div className="app-workspace">
        <DemoBanner />
        {!online && (
          <div role="status" className="mx-auto max-w-3xl border-b px-5 py-2 text-center text-xs font-bold" style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}>
            Offline mode — your changes stay on this device{['ready', 'live', 'reconnecting'].includes(app.cloudStatus?.kind) ? ' and will sync when you reconnect' : ''}.
          </div>
        )}
        <AppHeader
          tab={activeTab}
          onProfile={() => setProfileOpen(true)}
          onGuidance={() => { setGuidanceView('next'); setGuidanceOpen(true); }}
        />

        {/* Room at the foot for the tab bar and the screen's primary action. */}
        <main id="main" tabIndex={-1} className="app-main pb-44" onFocus={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.scrollIntoView?.({ block: 'start' });
        }}>
          {app.storageIssue && (
            <div role="alert" className="mx-5 mt-4 flex items-start gap-2 rounded-xl border p-3" style={{ borderColor: 'var(--warn)' }}>
              <AlertTriangle size={16} className="mt-0.5 shrink-0" style={{ color: 'var(--warn)' }} />
              <p className="text-[0.75rem] font-semibold leading-relaxed">{app.storageIssue.message}</p>
            </div>
          )}
          {activeTab === 'home' && (
            <HomeTab
              openRecipe={openRecipe}
              openPantry={() => setPantryOpen(true)}
              openGuidance={(view = 'next') => { setGuidanceView(view); setGuidanceOpen(true); }}
              goTab={goTab}
              goLog={goLog}
              // Home's week command centre opens the same guided loop Plan
              // and Guidance open — one entry, one journey, no tab detour.
              onOpenWeekLoop={(step) => { setWeekLoopStep(step || null); setWeekLoopOpen(true); }}
            />
          )}
          <Suspense fallback={<ScreenFallback />}>
            {activeTab === 'plan' && <PlanTab openRecipe={openRecipe} goTab={goTab} focusDate={planFocus} focusItem={planItem} tonightItem={tonightItem} onOpenWeekLoop={(step) => { setWeekLoopStep(step || null); setWeekLoopOpen(true); }} />}
            {activeTab === 'cook' && <CookTab openRecipe={openRecipe} goTab={goTab} />}
            {activeTab === 'learn' && (
              <LearnTab
                goTab={goTab}
                openGuidance={(view = 'next') => { setGuidanceView(view); setGuidanceOpen(true); }}
              />
            )}
            {activeTab === 'log' && <LogTab initialSheet={logIntent} onIntentUsed={() => setLogIntent(null)} />}
            {activeTab === 'shop' && <ShopTab quickAddKey={shopAdd} initialView={shopView} onViewChange={setShopView} onOpenPantry={() => setPantryOpen(true)} />}
            {activeTab === 'recipes' && <RecipesTab openRecipe={openRecipe} />}
          </Suspense>
        </main>
      </div>

      <TabBar tabs={tabs} active={activeTab} onNavigate={goTab}>
        <Suspense fallback={null}>
          <LauncherButtons onSearch={() => setLauncher('search')} onQuickAdd={() => setLauncher('quick')} />
        </Suspense>
      </TabBar>

      {/* Overlays */}
      <Sheet open={!!recipe} onClose={() => { setRecipe(null); setRecipeStartCooking(false); }} full label={recipe ? `${recipe.name}, recipe details` : undefined}>
        <Suspense fallback={<ScreenFallback />}>
          {recipe && <RecipeDetail recipe={recipe} onClose={() => { setRecipe(null); setRecipeStartCooking(false); setRecipeRecommendation(null); }} goTab={goTab} startCooking={recipeStartCooking} recommendationId={recipeRecommendation} />}
        </Suspense>
      </Sheet>
      <Sheet open={pantryOpen} onClose={() => { setPantryOpen(false); setPantryQuery(''); }} title="Smart pantry">
        <Suspense fallback={<ScreenFallback />}>
          <PantryView
            quickAddKey={pantryAdd}
            initialQuery={pantryQuery}
            onNotice={flash}
            onPlan={(item, intent) => {
              setPantryOpen(false); setPantryQuery('');
              // Rows pass the item (a string) + intent; header clicks pass an event.
              goTab('plan', typeof item === 'string' && item ? { item, tonight: intent === 'tonight' } : null);
            }}
          />
        </Suspense>
      </Sheet>
      <Sheet open={weekLoopOpen} onClose={() => { setWeekLoopOpen(false); setWeekLoopStep(null); }} title="Week loop">
        <Suspense fallback={<ScreenFallback />}>
          <WeekLoop
            initialStep={weekLoopStep}
            onClose={() => { setWeekLoopOpen(false); setWeekLoopStep(null); }}
            onCook={(recipe) => {
              // Hand the dish to the cook screen, remembering which loop step
              // sent us — coming back lands in the journey, not at the start.
              setWeekLoopStep('cook');
              setWeekLoopOpen(false);
              openRecipe(recipe, { startCooking: true });
            }}
          />
        </Suspense>
      </Sheet>
      <Sheet open={profileOpen} onClose={closeProfile} title={profileView ? PROFILE_VIEWS[profileView] : 'You'}>
        <ProfileTab view={profileView} setView={setProfileView} onNotice={flash} openGuidance={() => {
          setProfileOpen(false);
          setProfileView(null);
          setGuidanceView('next');
          setGuidanceOpen(true);
        }} />
      </Sheet>
      <Sheet open={guidanceOpen} onClose={() => setGuidanceOpen(false)} title="Guidance">
        <Suspense fallback={<ScreenFallback />}>
          <GuidancePanel
            key={`${guidanceOpen}-${guidanceView}`}
            initialView={guidanceView}
            onNavigate={(target, intent) => {
              setGuidanceOpen(false);
              if (target === 'log') goLog(intent || null);
              else goTab(target);
            }}
            onOpenWeekLoop={(step) => {
              setGuidanceOpen(false);
              setWeekLoopStep(step || null);
              setWeekLoopOpen(true);
            }}
            onOpenPantry={() => {
              setGuidanceOpen(false);
              setPantryOpen(true);
            }}
            onOpenProfile={() => {
              setGuidanceOpen(false);
              setProfileOpen(true);
            }}
          />
        </Suspense>
      </Sheet>
      <Suspense fallback={null}>
        {launcher === 'search' && <CommandPalette open onClose={() => setLauncher(null)} onRun={runResult} />}
        {launcher === 'quick' && <QuickAdd open onClose={() => setLauncher(null)} onRun={runQuick} onAddShopping={addQuickShopping} />}
      </Suspense>
      <Toast
        message={notice}
        onDismiss={() => setNotice('')}
        className="app-toast fixed left-1/2 bottom-40 z-[70] -translate-x-1/2"
        style={{ width: 'min(28rem, calc(100vw - 2rem))', background: 'var(--ink)', color: 'var(--bg)', boxShadow: 'var(--shadow-lg)' }}
      />
      {/* Sandbox walkthrough: floats over the app while a demo is open. */}
      <DemoWalkthrough onNavigate={goTab} />
      <GeofenceWatcher />
    </div>
  );
}

export function AppContent({ initialTab, initialShopView }) {
  return <Shell initialTab={initialTab} initialShopView={initialShopView} />;
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
