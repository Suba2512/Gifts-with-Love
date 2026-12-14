import type { ChecklistItem, SavedGiftPlan } from '../types/gift';

const GUEST_STORAGE_KEY = 'santas_workshop_guest_plans_v1';

export function loadGuestPlans(): SavedGiftPlan[] {
  try {
    const raw = localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveGuestPlan(plan: SavedGiftPlan): SavedGiftPlan[] {
  const existing = loadGuestPlans().filter((p) => p.id !== plan.id);
  const updated = [plan, ...existing];
  localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export function updateGuestPlanProgress(
  planId: string,
  checklistData: ChecklistItem[],
  completedSteps: number[]
): SavedGiftPlan[] {
  const existing = loadGuestPlans();
  const updated = existing.map((p) =>
    p.id === planId ? { ...p, checklistData, completedSteps } : p
  );
  localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export function deleteGuestPlan(planId: string): SavedGiftPlan[] {
  const updated = loadGuestPlans().filter((p) => p.id !== planId);
  localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export function clearGuestPlans(): void {
  localStorage.removeItem(GUEST_STORAGE_KEY);
}
