import { Request, Response } from 'express';
import { WardrobeRepository } from '../repositories/wardrobe.repository';
import { OutfitRepository } from '../repositories/outfit.repository';
import { AnalyticsService } from '../services/analytics.service';

const wardrobeRepo = new WardrobeRepository();
const outfitRepo = new OutfitRepository();
const analyticsService = new AnalyticsService();

export class AnalyticsController {
  async overview(req: Request, res: Response) {
    try {
      const user_id = req.query.user_id as string;
      const data = await analyticsService.getOverview(user_id);
      return res.status(200).json({ success: true, data });
    } catch (err: any) {
      return res.status(err.statusCode || 500).json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }

  async costPerWear(req: Request, res: Response) {
    try {
      const user_id = req.query.user_id as string;
      if (!user_id) return res.status(400).json({ success: false, message: 'user_id is required' });

      // items with purchase_price and usage_count > 0
      const items = await wardrobeRepo.listItems({ user_id, purchase_price: { $exists: true, $ne: null }, usage_count: { $gt: 0 } }, {});
      const withCpw = items.map((it: any) => ({ item: it, cpw: (it.purchase_price || 0) / (it.usage_count || 1) }));
      withCpw.sort((a, b) => a.cpw - b.cpw);
      const top10 = withCpw.slice(0, 10).map((x) => ({ item: x.item, cost_per_wear: x.cpw }));
      return res.status(200).json({ success: true, data: top10 });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }

  async styleStats(req: Request, res: Response) {
    try {
      const user_id = req.query.user_id as string;
      if (!user_id) return res.status(400).json({ success: false, message: 'user_id is required' });

      const since = new Date();
      since.setDate(since.getDate() - 30);
      const outfits = await outfitRepo.listOutfits({ user_id, last_worn: { $gte: since } }, {});
      const itemIds: string[] = [];
      outfits.forEach((o: any) => { if (o.items && o.items.length) itemIds.push(...o.items); });
      if (itemIds.length === 0) return res.status(200).json({ success: true, data: { categories: {}, total: 0 } });

      const items = await wardrobeRepo.getItemsByIds(itemIds);
      const counts: Record<string, number> = {};
      items.forEach((it: any) => { counts[it.category] = (counts[it.category] || 0) + 1; });
      const total = Object.values(counts).reduce((a, b) => a + b, 0);
      const distribution: Record<string, number> = {};
      Object.keys(counts).forEach((k) => { distribution[k] = +(counts[k] / total * 100).toFixed(1); });

      return res.status(200).json({ success: true, data: { categories: distribution, total } });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }
}
