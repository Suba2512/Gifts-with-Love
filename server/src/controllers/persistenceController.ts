import type { NextFunction, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth.js';
import { getSupabaseAdmin } from '../services/supabase/supabaseService.js';
import { SaveGiftPlanSchema, UpdateProgressSchema } from '../validators/giftValidators.js';

export async function handleSaveGiftPlan(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const supabase = getSupabaseAdmin();
    if (!supabase || !req.user) {
      res.status(503).json({ error: 'Database not configured.' });
      return;
    }

    const payload = SaveGiftPlanSchema.parse(req.body);
    const { recipient, recommendations, selection, checklistData, completedSteps } = payload;

    const { data: plan, error: planError } = await supabase
      .from('gift_plans')
      .insert({
        user_id: req.user.id,
        recipient: recipient.recipientName,
        relationship: recipient.relationship,
        occasion: recipient.occasion,
        budget: recipient.budget,
        currency: recipient.currency,
        interests: recipient.interests,
        emotional_intent: recipient.emotionalImpact,
        additional_context: recipient.additionalContext || '',
      })
      .select()
      .single();

    if (planError || !plan) {
      throw planError || new Error('Failed to create gift plan');
    }

    const recRows = recommendations.map((rec) => ({
      gift_plan_id: plan.id,
      title: rec.title,
      description: rec.description,
      estimated_cost: rec.estimatedCost,
      currency: rec.currency,
      execution_method: rec.executionMethod,
      recommendation_data: rec,
    }));

    const { data: insertedRecs, error: recsError } = await supabase
      .from('gift_recommendations')
      .insert(recRows)
      .select();

    if (recsError) {
      throw recsError;
    }

    let insertedSelection = null;
    if (selection && insertedRecs && insertedRecs.length > 0) {
      const matchedRec =
        insertedRecs.find((r) => r.recommendation_data?.id === selection.selectedGiftId) ||
        insertedRecs[0];

      const { data: selRow, error: selError } = await supabase
        .from('gift_selections')
        .insert({
          gift_plan_id: plan.id,
          recommendation_id: matchedRec.id,
          santa_reason: JSON.stringify(selection),
        })
        .select()
        .single();

      if (selError) throw selError;
      insertedSelection = selRow;

      await supabase.from('workshop_progress').insert({
        gift_plan_id: plan.id,
        recommendation_id: matchedRec.id,
        checklist_data: checklistData,
        completed_steps: completedSteps,
      });
    }

    res.status(201).json({
      plan,
      recommendations: insertedRecs,
      selection: insertedSelection,
    });
  } catch (err) {
    next(err);
  }
}

export async function handleListGiftPlans(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const supabase = getSupabaseAdmin();
    if (!supabase || !req.user) {
      res.status(503).json({ error: 'Database not configured.' });
      return;
    }

    const { data: plans, error } = await supabase
      .from('gift_plans')
      .select(`
        *,
        gift_recommendations (*),
        gift_selections (*),
        workshop_progress (*)
      `)
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.status(200).json({ plans: plans || [] });
  } catch (err) {
    next(err);
  }
}

export async function handleGetGiftPlan(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const supabase = getSupabaseAdmin();
    if (!supabase || !req.user) {
      res.status(503).json({ error: 'Database not configured.' });
      return;
    }

    const { id } = req.params;
    const { data: plan, error } = await supabase
      .from('gift_plans')
      .select(`
        *,
        gift_recommendations (*),
        gift_selections (*),
        workshop_progress (*)
      `)
      .eq('id', id)
      .eq('user_id', req.user.id)
      .single();

    if (error || !plan) {
      res.status(404).json({ error: 'Gift plan not found.' });
      return;
    }

    res.status(200).json({ plan });
  } catch (err) {
    next(err);
  }
}

export async function handleUpdateProgress(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const supabase = getSupabaseAdmin();
    if (!supabase || !req.user) {
      res.status(503).json({ error: 'Database not configured.' });
      return;
    }

    const { id } = req.params;
    const body = UpdateProgressSchema.parse(req.body);

    const { data: plan, error: planErr } = await supabase
      .from('gift_plans')
      .select('id')
      .eq('id', id)
      .eq('user_id', req.user.id)
      .single();

    if (planErr || !plan) {
      res.status(404).json({ error: 'Gift plan not found.' });
      return;
    }

    const { data: updated, error: updateErr } = await supabase
      .from('workshop_progress')
      .update({
        ...(body.checklistData !== undefined ? { checklist_data: body.checklistData } : {}),
        ...(body.completedSteps !== undefined ? { completed_steps: body.completedSteps } : {}),
        updated_at: new Date().toISOString(),
      })
      .eq('gift_plan_id', id)
      .select()
      .single();

    if (updateErr) throw updateErr;
    res.status(200).json({ progress: updated });
  } catch (err) {
    next(err);
  }
}

export async function handleDeleteGiftPlan(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const supabase = getSupabaseAdmin();
    if (!supabase || !req.user) {
      res.status(503).json({ error: 'Database not configured.' });
      return;
    }

    const { id } = req.params;
    const { error } = await supabase
      .from('gift_plans')
      .delete()
      .eq('id', id)
      .eq('user_id', req.user.id);

    if (error) throw error;
    res.status(200).json({ deleted: true, id });
  } catch (err) {
    next(err);
  }
}
