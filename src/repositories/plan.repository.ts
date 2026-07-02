import { PlanModel, IPlan } from '../models/plan.model';

export class PlanRepository {
  async createPlan(data: Partial<IPlan>): Promise<IPlan> {
    const p = new PlanModel(data);
    await p.save();
    return p;
  }

  async getPlanById(planId: string, userId: string): Promise<IPlan | null> {
    return PlanModel.findOne({ plan_id: planId, user_id: userId }).exec();
  }

  /**
   * List a user's plans, optionally constrained to a [from, to] date window
   * (inclusive). Sorted ascending by date so the calendar / upcoming list read
   * naturally.
   */
  async listPlansByUser(
    userId: string,
    range?: { from?: Date; to?: Date },
  ): Promise<IPlan[]> {
    const filter: any = { user_id: userId };
    if (range?.from || range?.to) {
      filter.date = {};
      if (range.from) filter.date.$gte = range.from;
      if (range.to) filter.date.$lte = range.to;
    }
    return PlanModel.find(filter).sort({ date: 1 }).exec();
  }

  async updatePlanById(
    planId: string,
    userId: string,
    data: Partial<IPlan>,
  ): Promise<IPlan | null> {
    return PlanModel.findOneAndUpdate(
      { plan_id: planId, user_id: userId },
      { $set: data },
      { new: true },
    ).exec();
  }

  async deletePlan(planId: string, userId: string): Promise<boolean> {
    const res = await PlanModel.deleteOne({ plan_id: planId, user_id: userId }).exec();
    return (res.deletedCount ?? 0) > 0;
  }
}
