import { Request, Response } from 'express';
import { ClosetService } from '../services/closet.service';

const closetService = new ClosetService();

export class ClosetController {
  async saveLayout(req: Request, res: Response) {
    try {
      const saved = await closetService.saveLayout(req.body);
      return res.status(200).json({ success: true, data: saved });
    } catch (err: any) {
      return res.status(err.statusCode || 500).json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }

  /** GET /api/closet?user_id= — list all of a user's wardrobes. */
  async listLayouts(req: Request, res: Response) {
    try {
      const layouts = await closetService.listLayouts(req.query.user_id as string);
      return res.status(200).json({ success: true, data: layouts });
    } catch (err: any) {
      return res.status(err.statusCode || 500).json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }

  /** GET /api/closet/:id?user_id= — a single wardrobe. */
  async getLayout(req: Request, res: Response) {
    try {
      const layout = await closetService.getLayout(String(req.params.id), req.query.user_id as string);
      return res.status(200).json({ success: true, data: layout });
    } catch (err: any) {
      return res.status(err.statusCode || 500).json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }

  /** DELETE /api/closet/:id?user_id= — remove a wardrobe. */
  async deleteLayout(req: Request, res: Response) {
    try {
      const userId = (req.query.user_id || req.body.user_id) as string;
      await closetService.deleteLayout(String(req.params.id), userId);
      return res.status(200).json({ success: true, message: 'Closet removed' });
    } catch (err: any) {
      return res.status(err.statusCode || 500).json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }
}
