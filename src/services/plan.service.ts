import { HttpError } from '../errors/http-error';
import { PlanRepository } from '../repositories/plan.repository';
import { OutfitRepository } from '../repositories/outfit.repository';
import { IPlan } from '../models/plan.model';

const planRepository = new PlanRepository();
const outfitRepository = new OutfitRepository();

/** Default reminder time: 8:00 AM on the planned day. */
function defaultReminderAt(date: Date): Date {
  const d = new Date(date);
  d.setHours(8, 0, 0, 0);
  return d;
}

export class PlanService {
  /** Schedule an outfit on a day. */
  async createPlan(data: {
    user_id?: string;
    outfit_id?: string;
    date?: string | Date;
    title?: string;
    note?: string;
    reminder_enabled?: boolean;
    reminder_at?: string | Date;
  }): Promise<IPlan> {
    if (!data.user_id) throw new HttpError(400, 'user_id is required');
    if (!data.outfit_id) throw new HttpError(400, 'outfit_id is required');
    if (!data.date) throw new HttpError(400, 'date is required');

    const date = new Date(data.date);
    if (isNaN(date.getTime())) throw new HttpError(400, 'date is invalid');

    // The outfit must exist and belong to this user.
    const outfit = await outfitRepository.getOutfitById(data.outfit_id);
    if (!outfit || outfit.user_id !== data.user_id) {
      throw new HttpError(404, 'Outfit not found');
    }

    const reminderEnabled = data.reminder_enabled ?? true;
    const payload: Partial<IPlan> = {
      user_id: data.user_id,
      outfit_id: data.outfit_id,
      date,
      title: data.title,
      note: data.note,
      reminder_enabled: reminderEnabled,
      reminder_at: data.reminder_at
        ? new Date(data.reminder_at)
        : reminderEnabled
        ? defaultReminderAt(date)
        : undefined,
    };
    return planRepository.createPlan(payload);
  }

  /** List a user's plans, optionally within a [from, to] window. */
  async listPlans(userId: string, from?: string, to?: string): Promise<IPlan[]> {
    if (!userId) throw new HttpError(400, 'user_id is required');
    const range = {
      from: from ? new Date(from) : undefined,
      to: to ? new Date(to) : undefined,
    };
    return planRepository.listPlansByUser(userId, range);
  }

  async getPlan(planId: string, userId: string): Promise<IPlan> {
    if (!userId) throw new HttpError(400, 'user_id is required');
    const plan = await planRepository.getPlanById(planId, userId);
    if (!plan) throw new HttpError(404, 'Plan not found');
    return plan;
  }

  /** Partial update — move to another day, edit note/title, toggle reminder. */
  async updatePlan(
    planId: string,
    userId: string,
    data: {
      date?: string | Date;
      title?: string;
      note?: string;
      reminder_enabled?: boolean;
      reminder_at?: string | Date;
      worn?: boolean;
    },
  ): Promise<IPlan> {
    if (!userId) throw new HttpError(400, 'user_id is required');

    const payload: Partial<IPlan> = {};
    if (data.date !== undefined) {
      const d = new Date(data.date);
      if (isNaN(d.getTime())) throw new HttpError(400, 'date is invalid');
      payload.date = d;
    }
    if (data.title !== undefined) payload.title = data.title;
    if (data.note !== undefined) payload.note = data.note;
    if (data.reminder_enabled !== undefined) payload.reminder_enabled = data.reminder_enabled;
    if (data.reminder_at !== undefined) {
      payload.reminder_at = data.reminder_at ? new Date(data.reminder_at) : undefined;
    }
    if (data.worn !== undefined) payload.worn = data.worn;

    const updated = await planRepository.updatePlanById(planId, userId, payload);
    if (!updated) throw new HttpError(404, 'Plan not found');
    return updated;
  }

  async deletePlan(planId: string, userId: string): Promise<void> {
    if (!userId) throw new HttpError(400, 'user_id is required');
    const ok = await planRepository.deletePlan(planId, userId);
    if (!ok) throw new HttpError(404, 'Plan not found');
  }
}
