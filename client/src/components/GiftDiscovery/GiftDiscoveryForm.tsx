import { useState } from 'react';
import { ArrowLeft, ArrowRight, Plus, Sparkles, X } from 'lucide-react';
import type { RecipientInput, SupportedCurrency } from '../../types/gift';

interface GiftDiscoveryFormProps {
  initialValue: RecipientInput;
  isSubmitting: boolean;
  onSubmit: (data: RecipientInput) => void;
}

const SUGGESTED_INTERESTS = [
  'Anime & Manga',
  'Cooking & Baking',
  'Photography',
  'Music & Vinyl',
  'Gardening',
  'Gaming',
  'Reading & Fiction',
  'Fitness & Outdoors',
  'Art & Sketching',
  'Travel & Adventure',
];

const EMOTIONAL_GOALS = [
  'Deeply seen & understood',
  'Nostalgic & warm',
  'Excited & adventurous',
  'Cozy & comforted',
  'Inspired & creative',
];

const CURRENCIES: SupportedCurrency[] = ['INR', 'USD', 'EUR', 'GBP', 'AUD', 'CAD', 'JPY'];

export function GiftDiscoveryForm({
  initialValue,
  isSubmitting,
  onSubmit,
}: GiftDiscoveryFormProps) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<RecipientInput>(initialValue);
  const [customInterest, setCustomInterest] = useState('');
  const [error, setError] = useState<string | null>(null);

  const steps = ['Who & Occasion', 'Budget & Interests', 'Needs & Feeling'];

  const validateStep = (currentStep: number): boolean => {
    setError(null);
    if (currentStep === 0) {
      if (!form.recipientName.trim()) {
        setError('Please tell Santa who this gift is for.');
        return false;
      }
      if (!form.relationship.trim()) {
        setError('Please share your relationship with the recipient.');
        return false;
      }
      if (!form.occasion.trim()) {
        setError('Please enter the occasion (e.g., Christmas, Birthday).');
        return false;
      }
    }
    if (currentStep === 1) {
      if (!Number.isFinite(form.budget) || form.budget <= 0) {
        setError('Please enter a valid positive budget.');
        return false;
      }
      if (form.interests.length === 0) {
        setError('Please select or add at least one interest.');
        return false;
      }
    }
    if (currentStep === 2) {
      if (!form.emotionalImpact.trim()) {
        setError('Please choose or describe the emotional impact you want.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(s + 1, steps.length - 1));
    }
  };

  const handleBack = () => {
    setError(null);
    setStep((s) => Math.max(s - 1, 0));
  };

  const toggleInterest = (interest: string) => {
    setForm((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }));
  };

  const addCustomInterest = () => {
    const trimmed = customInterest.trim();
    if (!trimmed) return;
    if (!form.interests.includes(trimmed)) {
      setForm((prev) => ({ ...prev, interests: [...prev.interests, trimmed] }));
    }
    setCustomInterest('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateStep(2)) {
      onSubmit(form);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="clay-surface mx-auto max-w-3xl p-6 md:p-10" noValidate>
      {/* Progress Indicator */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-widest text-[#DAF1DE]/70">
          {steps.map((label, idx) => (
            <span
              key={label}
              className={idx === step ? 'text-[#DAF1DE]' : 'text-[#DAF1DE]/45'}
            >
              {idx + 1}. {label}
            </span>
          ))}
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#051F20]">
          <div
            className="h-full rounded-full bg-[#DC2626] transition-all duration-300"
            style={{ width: `${((step + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 rounded-2xl border border-[#DC2626] bg-[#991B1B]/30 px-4 py-3 text-sm text-[#FFFFFF]"
        >
          {error}
        </div>
      )}

      {step === 0 && (
        <div className="space-y-5">
          <div>
            <label htmlFor="recipientName" className="mb-2 block text-sm font-semibold text-[#DAF1DE]">
              Recipient’s Name
            </label>
            <input
              id="recipientName"
              type="text"
              value={form.recipientName}
              onChange={(e) => setForm({ ...form, recipientName: e.target.value })}
              placeholder="e.g., Aarav, Maya, Mom"
              className="clay-input w-full px-4 py-3 text-base"
              required
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="relationship" className="mb-2 block text-sm font-semibold text-[#DAF1DE]">
                Your Relationship
              </label>
              <input
                id="relationship"
                type="text"
                value={form.relationship}
                onChange={(e) => setForm({ ...form, relationship: e.target.value })}
                placeholder="e.g., Best friend, Sister, Partner"
                className="clay-input w-full px-4 py-3 text-base"
                required
              />
            </div>

            <div>
              <label htmlFor="occasion" className="mb-2 block text-sm font-semibold text-[#DAF1DE]">
                Occasion
              </label>
              <input
                id="occasion"
                type="text"
                value={form.occasion}
                onChange={(e) => setForm({ ...form, occasion: e.target.value })}
                placeholder="e.g., Christmas, Birthday, Anniversary"
                className="clay-input w-full px-4 py-3 text-base"
                required
              />
            </div>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="budget" className="mb-2 block text-sm font-semibold text-[#DAF1DE]">
                Maximum Budget
              </label>
              <input
                id="budget"
                type="number"
                min={1}
                value={form.budget || ''}
                onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })}
                placeholder="2500"
                className="clay-input w-full px-4 py-3 text-base"
                required
              />
            </div>
            <div>
              <label htmlFor="currency" className="mb-2 block text-sm font-semibold text-[#DAF1DE]">
                Currency
              </label>
              <select
                id="currency"
                value={form.currency}
                onChange={(e) =>
                  setForm({ ...form, currency: e.target.value as SupportedCurrency })
                }
                className="clay-input w-full px-4 py-3 text-base"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className="mb-2 block text-sm font-semibold text-[#DAF1DE]">
              Interests & Passions (select or add your own)
            </span>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_INTERESTS.map((interest) => {
                const active = form.interests.includes(interest);
                return (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggleInterest(interest)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'border-[#DC2626] bg-[#DC2626] text-white'
                        : 'border-[#DAF1DE]/25 bg-[#051F20] text-[#DAF1DE]/80 hover:border-[#DAF1DE]'
                    }`}
                  >
                    {interest}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex gap-2">
              <input
                type="text"
                aria-label="Custom interest"
                value={customInterest}
                onChange={(e) => setCustomInterest(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomInterest();
                  }
                }}
                placeholder="Add custom interest (e.g., Attack on Titan, Pottery)"
                className="clay-input flex-1 px-4 py-2.5 text-sm"
              />
              <button
                type="button"
                onClick={addCustomInterest}
                className="clay-button-forest flex items-center gap-1 px-4 py-2.5 text-sm font-semibold"
              >
                <Plus className="h-4 w-4" /> Add
              </button>
            </div>

            {form.interests.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {form.interests.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#163832] px-3 py-1 text-xs font-medium text-[#DAF1DE]"
                  >
                    {item}
                    <button
                      type="button"
                      onClick={() => toggleInterest(item)}
                      aria-label={`Remove ${item}`}
                      className="hover:text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5">
          <div>
            <label htmlFor="needs" className="mb-2 block text-sm font-semibold text-[#DAF1DE]">
              What do they need right now? (optional)
            </label>
            <input
              id="needs"
              type="text"
              value={form.needs}
              onChange={(e) => setForm({ ...form, needs: e.target.value })}
              placeholder="e.g., Something warm for winter, a break from screens"
              className="clay-input w-full px-4 py-3 text-base"
            />
          </div>

          <div>
            <span className="mb-2 block text-sm font-semibold text-[#DAF1DE]">
              Desired Emotional Impact
            </span>
            <div className="mb-3 flex flex-wrap gap-2">
              {EMOTIONAL_GOALS.map((goal) => (
                <button
                  key={goal}
                  type="button"
                  onClick={() => setForm({ ...form, emotionalImpact: goal })}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                    form.emotionalImpact === goal
                      ? 'border-[#DC2626] bg-[#DC2626] text-white'
                      : 'border-[#DAF1DE]/25 bg-[#051F20] text-[#DAF1DE]/80 hover:border-[#DAF1DE]'
                  }`}
                >
                  {goal}
                </button>
              ))}
            </div>
            <input
              id="emotionalImpact"
              type="text"
              aria-label="Desired emotional impact"
              value={form.emotionalImpact}
              onChange={(e) => setForm({ ...form, emotionalImpact: e.target.value })}
              placeholder="Or describe how you want them to feel..."
              className="clay-input w-full px-4 py-3 text-base"
              required
            />
          </div>

          <div>
            <label htmlFor="additionalContext" className="mb-2 block text-sm font-semibold text-[#DAF1DE]">
              Additional Context (optional)
            </label>
            <textarea
              id="additionalContext"
              rows={3}
              value={form.additionalContext}
              onChange={(e) => setForm({ ...form, additionalContext: e.target.value })}
              placeholder="Any inside jokes, favorite colors, allergies, or constraints..."
              className="clay-input w-full px-4 py-3 text-base"
            />
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="mt-8 flex items-center justify-between gap-4">
        {step > 0 ? (
          <button
            type="button"
            onClick={handleBack}
            className="clay-button-forest flex items-center gap-2 px-5 py-3 text-sm font-semibold"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
        ) : (
          <div />
        )}

        {step < steps.length - 1 ? (
          <button
            type="button"
            onClick={handleNext}
            className="clay-button-crimson flex items-center gap-2 px-6 py-3 text-sm font-semibold"
          >
            Next <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={isSubmitting}
            className="clay-button-crimson flex items-center gap-2 px-7 py-3.5 text-sm font-bold disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" />
            {isSubmitting ? 'Asking the Elves...' : 'Consult Santa & the Elves'}
          </button>
        )}
      </div>
    </form>
  );
}
