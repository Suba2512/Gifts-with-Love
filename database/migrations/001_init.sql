-- ==============================================================================
-- SANTA'S WORKSHOP — SUPABASE POSTGRESQL SCHEMA & RLS
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL DEFAULT 'Workshop Guest',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- 2. Gift Plans
CREATE TABLE IF NOT EXISTS public.gift_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  recipient TEXT NOT NULL,
  relationship TEXT NOT NULL,
  occasion TEXT NOT NULL,
  budget NUMERIC NOT NULL CHECK (budget > 0),
  currency TEXT NOT NULL DEFAULT 'INR',
  interests TEXT[] NOT NULL DEFAULT '{}',
  emotional_intent TEXT NOT NULL,
  additional_context TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gift_plans_user_id ON public.gift_plans(user_id);

ALTER TABLE public.gift_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own gift plans"
  ON public.gift_plans FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 3. Gift Recommendations
CREATE TABLE IF NOT EXISTS public.gift_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gift_plan_id UUID NOT NULL REFERENCES public.gift_plans(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  estimated_cost NUMERIC NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'INR',
  execution_method TEXT NOT NULL CHECK (execution_method IN ('MAKE', 'BUY', 'EXPERIENCE')),
  recommendation_data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gift_recommendations_plan_id ON public.gift_recommendations(gift_plan_id);

ALTER TABLE public.gift_recommendations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage recommendations of own gift plans"
  ON public.gift_recommendations FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.gift_plans
      WHERE gift_plans.id = gift_recommendations.gift_plan_id
      AND gift_plans.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.gift_plans
      WHERE gift_plans.id = gift_recommendations.gift_plan_id
      AND gift_plans.user_id = auth.uid()
    )
  );

-- 4. Gift Selections (Santa's Choice)
CREATE TABLE IF NOT EXISTS public.gift_selections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gift_plan_id UUID NOT NULL REFERENCES public.gift_plans(id) ON DELETE CASCADE,
  recommendation_id UUID NOT NULL REFERENCES public.gift_recommendations(id) ON DELETE CASCADE,
  santa_reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gift_selections_plan_id ON public.gift_selections(gift_plan_id);

ALTER TABLE public.gift_selections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage selections of own gift plans"
  ON public.gift_selections FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.gift_plans
      WHERE gift_plans.id = gift_selections.gift_plan_id
      AND gift_plans.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.gift_plans
      WHERE gift_plans.id = gift_selections.gift_plan_id
      AND gift_plans.user_id = auth.uid()
    )
  );

-- 5. Workshop Progress
CREATE TABLE IF NOT EXISTS public.workshop_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gift_plan_id UUID NOT NULL REFERENCES public.gift_plans(id) ON DELETE CASCADE,
  recommendation_id UUID NOT NULL REFERENCES public.gift_recommendations(id) ON DELETE CASCADE,
  checklist_data JSONB NOT NULL DEFAULT '[]'::jsonb,
  completed_steps JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_workshop_progress_plan_id ON public.workshop_progress(gift_plan_id);

ALTER TABLE public.workshop_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage progress of own gift plans"
  ON public.workshop_progress FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.gift_plans
      WHERE gift_plans.id = workshop_progress.gift_plan_id
      AND gift_plans.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.gift_plans
      WHERE gift_plans.id = workshop_progress.gift_plan_id
      AND gift_plans.user_id = auth.uid()
    )
  );
