import { motion } from 'framer-motion';
import { RefreshCw, Sparkles, Hammer, ShoppingBag, Compass, CheckCircle2 } from 'lucide-react';
import type { ElfArgument, GiftRecommendation, SantaSelection } from '../../types/gift';
import { ElfCharacter } from '../Elves/ElfCharacter';

interface RecommendationsViewProps {
  recipientName: string;
  recommendations: GiftRecommendation[];
  elfDebate: ElfArgument[];
  debateError: string | null;
  santaSelection: SantaSelection | null;
  isRegenerating: boolean;
  onRegenerate: () => void;
  onOpenWorkshop: (gift: GiftRecommendation) => void;
  onSavePlan: () => void;
  isSaved: boolean;
}

const METHOD_BADGE = {
  MAKE: { label: 'Make It Yourself', icon: Hammer },
  BUY: { label: 'Curated Buy', icon: ShoppingBag },
  EXPERIENCE: { label: 'Experience', icon: Compass },
};

export function RecommendationsView({
  recipientName,
  recommendations,
  elfDebate,
  debateError,
  santaSelection,
  isRegenerating,
  onRegenerate,
  onOpenWorkshop,
  onSavePlan,
  isSaved,
}: RecommendationsViewProps) {
  const chosenGift =
    recommendations.find((r) => r.id === santaSelection?.selectedGiftId) || recommendations[0];

  return (
    <div className="space-y-12">
      {/* 1. Three Gift Recommendations */}
      <section aria-labelledby="recs-heading">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DAF1DE]/70">
              Crafted for {recipientName}
            </p>
            <h2 id="recs-heading" className="font-serif-editorial text-3xl font-bold text-[#DAF1DE] md:text-4xl">
              Three Personalized Gift Ideas
            </h2>
          </div>

          <button
            type="button"
            onClick={onRegenerate}
            disabled={isRegenerating}
            className="clay-button-forest flex items-center gap-2 px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${isRegenerating ? 'animate-spin' : ''}`} />
            {isRegenerating ? 'Asking the Elves...' : 'Not quite right? Ask the elves again.'}
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {recommendations.map((gift, idx) => {
            const MethodIcon = METHOD_BADGE[gift.executionMethod].icon;
            const isChosen = santaSelection?.selectedGiftId === gift.id;

            return (
              <motion.article
                key={gift.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className={`clay-surface flex flex-col justify-between p-6 ${
                  isChosen ? 'ring-2 ring-[#DC2626]' : ''
                }`}
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#051F20] px-3 py-1 text-xs font-semibold text-[#DAF1DE]">
                      <MethodIcon className="h-3.5 w-3.5 text-[#DC2626]" />
                      {METHOD_BADGE[gift.executionMethod].label}
                    </span>
                    <span className="text-sm font-bold text-[#DAF1DE]">
                      {gift.estimatedCost.toLocaleString()} {gift.currency}
                    </span>
                  </div>

                  <h3 className="font-serif-editorial text-2xl font-bold text-[#DAF1DE]">
                    {gift.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#DAF1DE]/85">
                    {gift.description}
                  </p>

                  <div className="mt-4 space-y-2 border-t border-[#DAF1DE]/10 pt-4 text-xs text-[#DAF1DE]/80">
                    <p>
                      <strong className="text-[#DAF1DE]">Why it fits:</strong> {gift.whyItFits}
                    </p>
                    <p>
                      <strong className="text-[#DAF1DE]">Personal touch:</strong> {gift.personalization}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenWorkshop(gift)}
                  className="clay-button-crimson mt-6 w-full py-3 text-sm font-bold"
                >
                  Open in Elves’ Workshop
                </button>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* 2. Three Elves Debate */}
      <section aria-labelledby="debate-heading">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DAF1DE]/70">
            Workshop Council
          </p>
          <h2 id="debate-heading" className="font-serif-editorial text-3xl font-bold text-[#DAF1DE]">
            Three Little Opinions Are Brewing
          </h2>
        </div>

        {debateError ? (
          <div className="clay-surface-deep p-6 text-sm text-[#DAF1DE]/80">
            {debateError}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {elfDebate.map((arg, idx) => {
              const supported = recommendations.find((r) => r.id === arg.supportedGiftId);
              return (
                <ElfCharacter
                  key={arg.elfName}
                  name={arg.elfName}
                  role={arg.role}
                  argument={arg.argument}
                  catchphrase={arg.catchphrase}
                  supportedGiftTitle={supported?.title}
                  delay={idx * 0.12}
                />
              );
            })}
          </div>
        )}
      </section>

      {/* 3. Santa's Final Selection */}
      {santaSelection && chosenGift && (
        <motion.section
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          aria-labelledby="santa-choice-heading"
          className="clay-surface border-2 border-[#DC2626]/60 p-8 md:p-10"
        >
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#DC2626]">
            AFTER CAREFUL CONSIDERATION...
          </p>
          <h2 id="santa-choice-heading" className="mt-1 font-serif-editorial text-3xl font-bold text-[#DAF1DE] md:text-4xl">
            Santa has made his choice: {chosenGift.title}
          </h2>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="clay-surface-deep p-4 text-sm">
              <strong className="block text-[#DAF1DE]">Why It Fits</strong>
              <p className="mt-1 text-[#DAF1DE]/80">{santaSelection.whyItFits}</p>
            </div>
            <div className="clay-surface-deep p-4 text-sm">
              <strong className="block text-[#DAF1DE]">Budget Alignment</strong>
              <p className="mt-1 text-[#DAF1DE]/80">{santaSelection.budgetAlignment}</p>
            </div>
            <div className="clay-surface-deep p-4 text-sm">
              <strong className="block text-[#DAF1DE]">Recipient Match</strong>
              <p className="mt-1 text-[#DAF1DE]/80">{santaSelection.recipientMatch}</p>
            </div>
            <div className="clay-surface-deep p-4 text-sm">
              <strong className="block text-[#DAF1DE]">Emotional Resonance</strong>
              <p className="mt-1 text-[#DAF1DE]/80">{santaSelection.emotionalResonance}</p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => onOpenWorkshop(chosenGift)}
              className="clay-button-crimson flex items-center gap-2 px-6 py-3 text-sm font-bold"
            >
              <Sparkles className="h-4 w-4" /> Craft or Get This Gift
            </button>

            <button
              type="button"
              onClick={onSavePlan}
              className="clay-button-forest flex items-center gap-2 px-6 py-3 text-sm font-semibold"
            >
              <CheckCircle2 className="h-4 w-4" />
              {isSaved ? 'Saved to Your Workshop' : 'Save Gift Plan'}
            </button>
          </div>
        </motion.section>
      )}
    </div>
  );
}
