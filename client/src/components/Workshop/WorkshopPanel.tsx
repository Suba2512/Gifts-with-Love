import { useEffect, useState } from 'react';
import {
  CheckSquare,
  Compass,
  ExternalLink,
  Hammer,
  ShoppingBag,
  Square,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  discoverExperiencesApi,
  discoverProductsApi,
  discoverTutorialsApi,
} from '../../services/apiClient';
import type {
  ChecklistItem,
  ExperienceResult,
  GiftRecommendation,
  ProductResult,
  TutorialResult,
} from '../../types/gift';

interface WorkshopPanelProps {
  gift: GiftRecommendation;
  checklistData: ChecklistItem[];
  completedSteps: number[];
  onUpdateChecklist: (items: ChecklistItem[]) => void;
  onToggleStep: (stepIdx: number) => void;
  onBack: () => void;
}

export function WorkshopPanel({
  gift,
  checklistData,
  completedSteps,
  onUpdateChecklist,
  onToggleStep,
  onBack,
}: WorkshopPanelProps) {
  const [activeTab, setActiveTab] = useState<'MAKE' | 'BUY' | 'EXPERIENCE'>(gift.executionMethod);
  const [tutorials, setTutorials] = useState<TutorialResult[]>([]);
  const [products, setProducts] = useState<ProductResult[]>([]);
  const [experiences, setExperiences] = useState<ExperienceResult[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [locationInput, setLocationInput] = useState('');
  const [expandedSteps, setExpandedSteps] = useState<Record<number, boolean>>({ 0: true });

  const loadTabDiscovery = async (tab: 'MAKE' | 'BUY' | 'EXPERIENCE', loc?: string) => {
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      if (tab === 'MAKE') {
        const res = await discoverTutorialsApi(gift);
        setTutorials(res.tutorials);
        setNotice(res.notice || null);
      } else if (tab === 'BUY') {
        const res = await discoverProductsApi(gift);
        setProducts(res.products);
        setNotice(res.notice || null);
      } else {
        const res = await discoverExperiencesApi(gift, loc);
        setExperiences(res.experiences);
        setNotice(res.notice || null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Discovery failed. Use manual search.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTabDiscovery(activeTab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, gift.id]);

  const toggleChecklistItem = (index: number) => {
    const updated = checklistData.map((entry, i) =>
      i === index ? { ...entry, checked: !entry.checked } : entry
    );
    onUpdateChecklist(updated);
  };

  return (
    <div className="space-y-8">
      <button
        type="button"
        onClick={onBack}
        className="clay-button-forest inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Recommendations
      </button>

      <div className="clay-surface p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DAF1DE]/70">
              The Elves’ Workshop
            </p>
            <h2 className="mt-1 font-serif-editorial text-3xl font-bold text-[#DAF1DE]">
              {gift.title}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#DAF1DE]/80">{gift.description}</p>
          </div>
          <div className="clay-surface-deep px-4 py-3 text-right">
            <span className="block text-xs text-[#DAF1DE]/60">Estimated Cost</span>
            <span className="text-xl font-bold text-[#DAF1DE]">
              {gift.estimatedCost.toLocaleString()} {gift.currency}
            </span>
          </div>
        </div>

        {/* Pathway Tabs */}
        <div className="mt-6 flex flex-wrap gap-3">
          {(['MAKE', 'BUY', 'EXPERIENCE'] as const).map((tab) => {
            const Icon = tab === 'MAKE' ? Hammer : tab === 'BUY' ? ShoppingBag : Compass;
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold transition ${
                  active ? 'clay-button-crimson' : 'clay-button-forest'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab === 'MAKE' ? 'Make It Yourself' : tab === 'BUY' ? 'Buy It' : 'Experience'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Discovery Content */}
      <div className="clay-surface p-6 md:p-8">
        {loading && (
          <p className="text-sm text-[#DAF1DE]/80">The elves are searching the shelves...</p>
        )}

        {error && (
          <div role="alert" className="rounded-2xl border border-[#DC2626] bg-[#991B1B]/30 p-4 text-sm">
            {error}
          </div>
        )}

        {notice && (
          <div className="mb-4 rounded-2xl border border-[#DAF1DE]/20 bg-[#051F20] p-3 text-xs text-[#DAF1DE]/80">
            {notice}
          </div>
        )}

        {activeTab === 'MAKE' && (
          <div className="space-y-8">
            {/* Materials Checklist */}
            {checklistData.length > 0 && (
              <div>
                <h3 className="font-serif-editorial text-2xl font-bold text-[#DAF1DE]">
                  Materials Checklist
                </h3>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {checklistData.map((entry, idx) => (
                    <li key={entry.item}>
                      <button
                        type="button"
                        onClick={() => toggleChecklistItem(idx)}
                        className="clay-surface-deep flex w-full items-center gap-3 px-4 py-3 text-left text-sm"
                      >
                        {entry.checked ? (
                          <CheckSquare className="h-4 w-4 shrink-0 text-[#DC2626]" />
                        ) : (
                          <Square className="h-4 w-4 shrink-0 text-[#DAF1DE]/60" />
                        )}
                        <span className={entry.checked ? 'line-through opacity-60' : ''}>
                          {entry.item}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Step-by-step Instructions */}
            {gift.diyDetails?.steps && gift.diyDetails.steps.length > 0 && (
              <div>
                <h3 className="font-serif-editorial text-2xl font-bold text-[#DAF1DE]">
                  Workshop Instructions
                </h3>
                <div className="mt-3 space-y-3">
                  {gift.diyDetails.steps.map((stepText, idx) => {
                    const isDone = completedSteps.includes(idx);
                    const isExpanded = Boolean(expandedSteps[idx]);
                    return (
                      <div key={idx} className="clay-surface-deep p-4">
                        <div className="flex items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => onToggleStep(idx)}
                            className="flex items-center gap-3 text-left text-sm font-semibold"
                          >
                            {isDone ? (
                              <CheckSquare className="h-4 w-4 text-[#DC2626]" />
                            ) : (
                              <Square className="h-4 w-4 text-[#DAF1DE]/60" />
                            )}
                            <span className={isDone ? 'line-through opacity-60' : ''}>
                              Step {idx + 1}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }))
                            }
                            aria-label={`Toggle step ${idx + 1}`}
                            className="text-[#DAF1DE]/70 hover:text-[#DAF1DE]"
                          >
                            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          </button>
                        </div>
                        {isExpanded && (
                          <p className="mt-2 pl-7 text-sm text-[#DAF1DE]/85">{stepText}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Tutorials */}
            <div>
              <h3 className="font-serif-editorial text-2xl font-bold text-[#DAF1DE]">
                Video Tutorials
              </h3>
              <div className="mt-3 grid gap-4 md:grid-cols-2">
                {tutorials.map((tut) => (
                  <a
                    key={tut.id}
                    href={tut.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="clay-surface-deep flex items-center justify-between gap-4 p-4 transition hover:border-[#DAF1DE]/40"
                  >
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#DC2626]">
                        {tut.isVerified ? 'Verified YouTube Tutorial' : 'YouTube Search Result'}
                      </span>
                      <p className="mt-1 font-semibold text-[#DAF1DE]">{tut.title}</p>
                      <p className="text-xs text-[#DAF1DE]/60">{tut.channelTitle}</p>
                    </div>
                    <ExternalLink className="h-4 w-4 shrink-0 text-[#DAF1DE]" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'BUY' && (
          <div className="grid gap-4 md:grid-cols-2">
            {products.map((prod) => (
              <a
                key={prod.id}
                href={prod.url}
                target="_blank"
                rel="noopener noreferrer"
                className="clay-surface-deep flex items-center justify-between gap-4 p-4 transition hover:border-[#DAF1DE]/40"
              >
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#DC2626]">
                    {prod.isVerified ? prod.merchant : 'Shopping Search'}
                  </span>
                  <p className="mt-1 font-semibold text-[#DAF1DE]">{prod.title}</p>
                  {prod.price && <p className="text-sm font-bold text-[#DAF1DE]">{prod.price}</p>}
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-[#DAF1DE]" />
              </a>
            ))}
          </div>
        )}

        {activeTab === 'EXPERIENCE' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={locationInput}
                onChange={(e) => setLocationInput(e.target.value)}
                placeholder="Optional city or neighborhood (e.g., Bengaluru, Mumbai)"
                className="clay-input flex-1 px-4 py-2.5 text-sm"
              />
              <button
                type="button"
                onClick={() => loadTabDiscovery('EXPERIENCE', locationInput)}
                className="clay-button-forest px-5 py-2.5 text-sm font-semibold"
              >
                Update Location
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {experiences.map((exp) => (
                <a
                  key={exp.id}
                  href={exp.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="clay-surface-deep flex items-center justify-between gap-4 p-4 transition hover:border-[#DAF1DE]/40"
                >
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#DC2626]">
                      {exp.isVerified ? 'Bookable Experience' : 'Experience Search'}
                    </span>
                    <p className="mt-1 font-semibold text-[#DAF1DE]">{exp.title}</p>
                    <p className="mt-1 text-xs text-[#DAF1DE]/70">{exp.snippet}</p>
                  </div>
                  <ExternalLink className="h-4 w-4 shrink-0 text-[#DAF1DE]" />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
