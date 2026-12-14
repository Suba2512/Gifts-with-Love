import { Trash2, FolderOpen, PlusCircle } from 'lucide-react';
import type { SavedGiftPlan } from '../../types/gift';

interface SavedGiftsDrawerProps {
  plans: SavedGiftPlan[];
  onLoadPlan: (plan: SavedGiftPlan) => void;
  onDeletePlan: (planId: string) => void;
  onNewPlan: () => void;
}

export function SavedGiftsDrawer({
  plans,
  onLoadPlan,
  onDeletePlan,
  onNewPlan,
}: SavedGiftsDrawerProps) {
  return (
    <section aria-labelledby="saved-heading" className="clay-surface p-6 md:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DAF1DE]/70">
            Your Workshop Ledger
          </p>
          <h2 id="saved-heading" className="font-serif-editorial text-3xl font-bold text-[#DAF1DE]">
            Saved Gift Plans ({plans.length})
          </h2>
        </div>

        <button
          type="button"
          onClick={onNewPlan}
          className="clay-button-crimson flex items-center gap-2 px-5 py-2.5 text-sm font-bold"
        >
          <PlusCircle className="h-4 w-4" /> Plan for Another Recipient
        </button>
      </div>

      {plans.length === 0 ? (
        <div className="clay-surface-deep p-6 text-center text-sm text-[#DAF1DE]/75">
          No saved gift plans yet. Discover a gift and save it to keep track of your workshop progress!
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => {
            const chosen =
              plan.recommendations.find((r) => r.id === plan.selection?.selectedGiftId) ||
              plan.recommendations[0];
            return (
              <div key={plan.id} className="clay-surface-deep flex flex-col justify-between p-5">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#DC2626]">
                    {plan.recipient.occasion} · {plan.recipient.relationship}
                  </span>
                  <h3 className="mt-1 font-serif-editorial text-2xl font-bold text-[#DAF1DE]">
                    {plan.recipient.recipientName}
                  </h3>
                  {chosen && (
                    <p className="mt-2 text-sm text-[#DAF1DE]/80">
                      Chosen: <strong className="text-[#DAF1DE]">{chosen.title}</strong>
                    </p>
                  )}
                </div>

                <div className="mt-5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onLoadPlan(plan)}
                    className="clay-button-forest flex flex-1 items-center justify-center gap-1.5 py-2 text-xs font-semibold"
                  >
                    <FolderOpen className="h-3.5 w-3.5" /> Open
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeletePlan(plan.id)}
                    aria-label={`Delete plan for ${plan.recipient.recipientName}`}
                    className="rounded-xl border border-[#DC2626]/40 bg-[#991B1B]/25 p-2 text-[#DAF1DE] hover:bg-[#DC2626]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
