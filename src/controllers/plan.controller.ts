import { Request, Response } from 'express';
import { PlanService } from '../services/plan.service';

const planService = new PlanService();

export class PlanController {
  /** POST /api/plans — schedule an outfit on a day. */
  async createPlan(req: Request, res: Response) {
    try {
      const plan = await planService.createPlan(req.body);
      return res.status(201).json({ success: true, data: plan });
    } catch (err: any) {
      return res
        .status(err.statusCode || 500)
        .json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }

  /** GET /api/plans?user_id=&from=&to= — list plans (optionally within a window). */
  async listPlans(req: Request, res: Response) {
    try {
      const plans = await planService.listPlans(
        req.query.user_id as string,
        req.query.from as string | undefined,
        req.query.to as string | undefined,
      );
      return res.status(200).json({ success: true, data: plans });
    } catch (err: any) {
      return res
        .status(err.statusCode || 500)
        .json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }

  /** GET /api/plans/:id?user_id= — a single plan. */
  async getPlan(req: Request, res: Response) {
    try {
      const plan = await planService.getPlan(String(req.params.id), req.query.user_id as string);
      return res.status(200).json({ success: true, data: plan });
    } catch (err: any) {
      return res
        .status(err.statusCode || 500)
        .json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }

  /** PATCH /api/plans/:id — move day, edit note/title, toggle reminder, mark worn. */
  async updatePlan(req: Request, res: Response) {
    try {
      const userId = (req.query.user_id || req.body.user_id) as string;
      const plan = await planService.updatePlan(String(req.params.id), userId, req.body);
      return res.status(200).json({ success: true, data: plan });
    } catch (err: any) {
      return res
        .status(err.statusCode || 500)
        .json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }

  /** DELETE /api/plans/:id?user_id= — unschedule. */
  async deletePlan(req: Request, res: Response) {
    try {
      const userId = (req.query.user_id || req.body.user_id) as string;
      await planService.deletePlan(String(req.params.id), userId);
      return res.status(200).json({ success: true, message: 'Plan removed' });
    } catch (err: any) {
      return res
        .status(err.statusCode || 500)
        .json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }
}
