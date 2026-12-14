import { useEffect, useState } from 'react';
import { Gift, Sparkles, BookMarked } from 'lucide-react';
import { GiftDiscoveryForm } from './components/GiftDiscovery/GiftDiscoveryForm';
import { RecommendationsView } from './components/Recommendations/RecommendationsView';
import { SantaCharacter } from './components/Santa/SantaCharacter';
import { SavedGiftsDrawer } from './components/SavedGifts/SavedGiftsDrawer';
import { SnowfallCanvas } from './components/Snowfall/SnowfallCanvas';
import { WorkshopPanel } from './components/Workshop/WorkshopPanel';
import {
  fetchElfDebate,
  fetchSantaSelection,
  generateGifts,
  regenerateGifts,
} from './services/apiClient';
import {
  deleteGuestPlan,
  loadGuestPlans,
  saveGuestPlan,
  updateGuestPlanProgress,
} from './services/storageService';
import type {
  ChecklistItem,
  ElfArgument,
  GiftRecommendation,
  RecipientInput,
  SantaSelection,
  SavedGiftPlan,
} from './types/gift';

type AppView = 'hero' | 'discover' | 'results' | 'workshop' | 'saved';

const INITIAL_RECIPIENT: RecipientInput = {
  recipientName: '',
  relationship: '',
  occasion: 'Christmas',
  budget: 2500,
  currency: 'INR',
  interests: [],
  needs: '',
  emotionalImpact: '',
  additionalContext: '',
};

export function App() {
  const [view, setView] = useState<AppView>('hero');
  const [recipient, setRecipient] = useState<RecipientInput>(INITIAL_RECIPIENT);
  const [recommendations, setRecommendations] = useState<GiftRecommendation[]>([]);
  const [excludedTitles, setExcludedTitles] = useState<string[]>([]);
  const [elfDebate, setElfDebate] = useState<ElfArgument[]>([]);
  const [debateError, setDebateError] = useState<string | null>(null);
  const [santaSelection, setSantaSelection] = useState<SantaSelection | null>(null);
  const [activeWorkshopGift, setActiveWorkshopGift] = useState<GiftRecommendation | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [savedPlans, setSavedPlans] = useState<SavedGiftPlan[]>([]);
  const [currentPlanId, setCurrentPlanId] = useState<string | null>(null);
  const [checklistData, setChecklistData] = useState<ChecklistItem[]>([]);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  useEffect(() => {
    setSavedPlans(loadGuestPlans());
  }, []);

  const runDebateAndSelection = async (
    recInput: RecipientInput,
    recs: GiftRecommendation[]
  ) => {
    setDebateError(null);
    setLoadingMessage('Three little opinions are brewing...');

    const [debateResult, selectionResult] = await Promise.allSettled([
      fetchElfDebate(recInput, recs),
      fetchSantaSelection(recInput, recs),
    ]);

    if (debateResult.status === 'fulfilled') {
      setElfDebate(debateResult.value);
    } else {
      setElfDebate([]);
      setDebateError('The elves got distracted by hot cocoa — debate could not load, but your 3 gifts are ready!');
    }

    if (selectionResult.status === 'fulfilled') {
      setSantaSelection(selectionResult.value);
    } else {
      setSantaSelection(null);
    }
  };

  const handleDiscoverSubmit = async (data: RecipientInput) => {
    setRecipient(data);
    setIsLoading(true);
    setError(null);
    setCurrentPlanId(null);
    setLoadingMessage('The elves are searching the shelves...');

    try {
      const recs = await generateGifts(data);
      setRecommendations(recs);
      setExcludedTitles(recs.map((r) => r.title));
      setView('results');
      await runDebateAndSelection(data, recs);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Santa’s workshop could not reach Gemini AI. Please check your configuration and try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegenerate = async () => {
    setIsLoading(true);
    setError(null);
    setLoadingMessage('Asking the elves for fresh ideas...');

    try {
      const recs = await regenerateGifts(recipient, excludedTitles);
      setRecommendations(recs);
      setExcludedTitles((prev) => [...prev, ...recs.map((r) => r.title)]);
      await runDebateAndSelection(recipient, recs);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not regenerate gift ideas. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenWorkshop = (gift: GiftRecommendation) => {
    setActiveWorkshopGift(gift);
    setChecklistData(
      (gift.materials || []).map((item) => ({ item, checked: false }))
    );
    setCompletedSteps([]);
    setView('workshop');
  };

  const handleSavePlan = () => {
    const id = currentPlanId || crypto.randomUUID();
    const newPlan: SavedGiftPlan = {
      id,
      recipient,
      recommendations,
      selection: santaSelection,
      checklistData,
      completedSteps,
      createdAt: new Date().toISOString(),
      source: 'guest',
    };
    const updated = saveGuestPlan(newPlan);
    setSavedPlans(updated);
    setCurrentPlanId(id);
  };

  const handleUpdateChecklist = (items: ChecklistItem[]) => {
    setChecklistData(items);
    if (currentPlanId) {
      setSavedPlans(updateGuestPlanProgress(currentPlanId, items, completedSteps));
    }
  };

  const handleToggleStep = (stepIdx: number) => {
    const updatedSteps = completedSteps.includes(stepIdx)
      ? completedSteps.filter((s) => s !== stepIdx)
      : [...completedSteps, stepIdx];
    setCompletedSteps(updatedSteps);
    if (currentPlanId) {
      setSavedPlans(updateGuestPlanProgress(currentPlanId, checklistData, updatedSteps));
    }
  };

  const handleLoadPlan = (plan: SavedGiftPlan) => {
    setRecipient(plan.recipient);
    setRecommendations(plan.recommendations);
    setSantaSelection(plan.selection);
    setChecklistData(plan.checklistData);
    setCompletedSteps(plan.completedSteps);
    setCurrentPlanId(plan.id);
    setView('results');
  };

  const handleDeletePlan = (planId: string) => {
    setSavedPlans(deleteGuestPlan(planId));
    if (currentPlanId === planId) {
      setCurrentPlanId(null);
    }
  };

  const handleStartNew = () => {
    setRecipient(INITIAL_RECIPIENT);
    setRecommendations([]);
    setExcludedTitles([]);
    setElfDebate([]);
    setSantaSelection(null);
    setCurrentPlanId(null);
    setError(null);
    setView('discover');
  };

  return (
    <div className="relative min-h-screen bg-[#051F20] text-[#DAF1DE]">
      <SnowfallCanvas />

      {/* Top Navigation */}
      <header className="relative z-20 mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <button
          type="button"
          onClick={() => setView('hero')}
          className="flex items-center gap-2.5 text-left"
        >
          <Gift className="h-6 w-6 text-[#DC2626]" />
          <span className="font-serif-editorial text-2xl font-bold tracking-wide text-[#DAF1DE]">
            Santa’s Workshop
          </span>
        </button>

        <div className="flex items-center gap-3">
          <span className="hidden rounded-full border border-[#DAF1DE]/20 bg-[#163832] px-3.5 py-1 text-[11px] font-bold tracking-[0.18em] text-[#DAF1DE] sm:inline-block">
            THE ELVES ARE AWAKE
          </span>
          <button
            type="button"
            onClick={() => setView('saved')}
            className="clay-button-forest flex items-center gap-2 px-4 py-2 text-xs font-semibold"
          >
            <BookMarked className="h-4 w-4" />
            Saved ({savedPlans.length})
          </button>
        </div>
      </header>

      <main className="relative z-20 mx-auto max-w-6xl px-6 pb-20 pt-4">
        {error && (
          <div
            role="alert"
            className="mb-8 rounded-2xl border border-[#DC2626] bg-[#991B1B]/35 p-4 text-sm text-[#FFFFFF]"
          >
            <p className="font-semibold">{error}</p>
          </div>
        )}

        {isLoading && (
          <div className="clay-surface mb-8 p-8 text-center">
            <Sparkles className="mx-auto h-8 w-8 animate-pulse text-[#DC2626]" />
            <p className="mt-3 font-serif-editorial text-2xl font-bold text-[#DAF1DE]">
              {loadingMessage || 'Santa is reviewing your wish...'}
            </p>
          </div>
        )}

        {view === 'hero' && (
          <section className="relative flex min-h-[75vh] flex-col justify-center py-12">
            <div className="max-w-2xl space-y-6">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#DAF1DE]/70">
                North Pole Editorial · Personalized Gift Studio
              </p>
              <h1 className="font-serif-editorial text-5xl font-bold leading-[1.08] text-[#DAF1DE] md:text-7xl">
                Some gifts are bought.
                <br />
                The best ones are felt.
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-[#DAF1DE]/80 md:text-lg">
                Tell Santa about someone special. We’ll find a gift that feels like it was made just for them.
              </p>

              <div className="flex flex-wrap gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => setView('discover')}
                  className="clay-button-crimson flex items-center gap-2 px-7 py-4 text-base font-bold"
                >
                  <Sparkles className="h-5 w-5" />
                  Find Their Christmas Magic
                </button>
                <button
                  type="button"
                  onClick={() => setView('saved')}
                  className="clay-button-forest px-6 py-4 text-base font-semibold"
                >
                  Explore the Workshop
                </button>
              </div>
            </div>

            <SantaCharacter className="mt-10 self-end md:absolute md:bottom-4 md:right-0 md:mt-0" />
          </section>
        )}

        {view === 'discover' && (
          <section className="py-6">
            <div className="mb-8 text-center">
              <h1 className="font-serif-editorial text-4xl font-bold text-[#DAF1DE] md:text-5xl">
                Tell Santa About Them
              </h1>
              <p className="mt-2 text-sm text-[#DAF1DE]/75">
                Every detail helps Pip, Jingle, and Noel craft three meaningful ideas.
              </p>
            </div>
            <GiftDiscoveryForm
              initialValue={recipient}
              isSubmitting={isLoading}
              onSubmit={handleDiscoverSubmit}
            />
          </section>
        )}

        {view === 'results' && recommendations.length > 0 && (
          <RecommendationsView
            recipientName={recipient.recipientName}
            recommendations={recommendations}
            elfDebate={elfDebate}
            debateError={debateError}
            santaSelection={santaSelection}
            isRegenerating={isLoading}
            onRegenerate={handleRegenerate}
            onOpenWorkshop={handleOpenWorkshop}
            onSavePlan={handleSavePlan}
            isSaved={Boolean(currentPlanId)}
          />
        )}

        {view === 'workshop' && activeWorkshopGift && (
          <WorkshopPanel
            gift={activeWorkshopGift}
            checklistData={checklistData}
            completedSteps={completedSteps}
            onUpdateChecklist={handleUpdateChecklist}
            onToggleStep={handleToggleStep}
            onBack={() => setView('results')}
          />
        )}

        {view === 'saved' && (
          <SavedGiftsDrawer
            plans={savedPlans}
            onLoadPlan={handleLoadPlan}
            onDeletePlan={handleDeletePlan}
            onNewPlan={handleStartNew}
          />
        )}
      </main>
    </div>
  );
}

export default App;
