import { Request, Response } from 'express';
import { OutfitRepository } from '../repositories/outfit.repository';
import { WardrobeRepository } from '../repositories/wardrobe.repository';
import { PlanModel } from '../models/plan.model';

const outfitRepo = new OutfitRepository();
const wardrobeRepo = new WardrobeRepository();

export class OutfitController {
  async planOutfit(req: Request, res: Response) {
    try {
      const { user_id, name, items, seasonal_tag } = req.body;
      if (!user_id || !name || !items || !Array.isArray(items)) {
        return res.status(400).json({ success: false, message: 'user_id, name and items[] are required' });
      }
      const outfit = await outfitRepo.createOutfit({ user_id, name, items, seasonal_tag } as any);
      return res.status(201).json({ success: true, data: outfit });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }

  async wearOutfit(req: Request, res: Response) {
    try {
      const outfitId = String(req.params.id);
      const when = req.body.date ? new Date(req.body.date) : new Date();
      const outfit = await outfitRepo.getOutfitById(outfitId);
      if (!outfit) return res.status(404).json({ success: false, message: 'Outfit not found' });

      // increment usage_count on each item
      if (outfit.items && outfit.items.length > 0) {
        await wardrobeRepo.incrementUsageCounts(outfit.items);
      }

      const updated = await outfitRepo.updateOutfitById(outfitId, { last_worn: when } as any);
      return res.status(200).json({ success: true, data: updated });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }

  async listOutfits(req: Request, res: Response) {
    try {
      const user_id = req.query.user_id as string | undefined;
      const filter: any = {};
      if (user_id) filter.user_id = user_id;
      const outfits = await outfitRepo.listOutfits(filter, {});
      return res.status(200).json({ success: true, data: outfits });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }

  async getOutfit(req: Request, res: Response) {
    try {
      const outfit = await outfitRepo.getOutfitById(String(req.params.id));
      if (!outfit) return res.status(404).json({ success: false, message: 'Outfit not found' });
      return res.status(200).json({ success: true, data: outfit });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }

  async updateOutfit(req: Request, res: Response) {
    try {
      const outfitId = String(req.params.id);
      const { name, items, is_favorite } = req.body;
      const patch: any = {};
      if (name !== undefined) patch.name = name;
      if (items !== undefined) {
        if (!Array.isArray(items)) {
          return res.status(400).json({ success: false, message: 'items must be an array' });
        }
        patch.items = items;
      }
      if (is_favorite !== undefined) patch.is_favorite = is_favorite;

      const updated = await outfitRepo.updateOutfitById(outfitId, patch);
      if (!updated) return res.status(404).json({ success: false, message: 'Outfit not found' });
      return res.status(200).json({ success: true, data: updated });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }

  async deleteOutfit(req: Request, res: Response) {
    try {
      const outfitId = String(req.params.id);
      const userId = (req.query.user_id || req.body.user_id) as string;
      if (!userId) return res.status(400).json({ success: false, message: 'user_id is required' });

      const ok = await outfitRepo.deleteOutfit(outfitId, userId);
      if (!ok) return res.status(404).json({ success: false, message: 'Outfit not found' });

      // Remove any plans that scheduled this outfit so the calendar stays clean.
      await PlanModel.deleteMany({ outfit_id: outfitId, user_id: userId }).exec();

      return res.status(200).json({ success: true, message: 'Outfit removed' });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }
}
