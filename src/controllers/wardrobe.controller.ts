import { Request, Response } from 'express';
import { WardrobeRepository } from '../repositories/wardrobe.repository';
import { CategoryRepository } from '../repositories/category.repository';
import { WardrobeService } from '../services/wardrobe.service';
import { enqueuePaletteJob } from '../utils/palette.worker';
import path from 'path';

const repo = new WardrobeRepository();
const categoryRepo = new CategoryRepository();
const wardrobeService = new WardrobeService();

export class WardrobeController {
  async addItem(req: Request, res: Response) {
    try {
      const { user_id, name, category, sub_category, brand, material, color, season, colors, storage_location_id, purchase_price, purchase_date, tags } = req.body;

      // Photo is optional; items without one render with a placeholder.
      const imageUrl = req.file ? `/uploads/images/${req.file.filename}` : '';

      // validate category/sub_category exists (global or user)
      const cat = await categoryRepo.findCategoryByName(user_id || null, category);
      if (!cat) {
        return res.status(400).json({ success: false, message: 'Invalid category' });
      }

      if (sub_category && !cat.subcategories.includes(sub_category)) {
        return res.status(400).json({ success: false, message: 'Invalid sub_category for this category' });
      }

      const item = await repo.createItem({
        user_id,
        name,
        category,
        sub_category,
        brand,
        material,
        color,
        season,
        colors: colors ? String(colors).split(',').map((c) => c.trim()).filter(Boolean) : [],
        image_url: imageUrl,
        storage_location_id,
        purchase_price: purchase_price ? Number(purchase_price) : undefined,
        purchase_date: purchase_date ? new Date(purchase_date) : undefined,
        tags: tags ? String(tags).split(',').map((t) => t.trim()) : [],
      } as any);

      // enqueue palette job using disk path (only when a photo was uploaded)
      if (req.file) {
        const imagePath = path.join(process.cwd(), 'uploads', 'images', req.file.filename);
        enqueuePaletteJob(imagePath, item.item_id);
      }

      return res.status(201).json({ success: true, data: item });
    } catch (err: any) {
      console.error(err);
      return res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }

  async listItems(req: Request, res: Response) {
    const user_id = req.query.user_id as string | undefined;
    const filter: any = {};
    if (user_id) filter.user_id = user_id;
    const items = await repo.listItems(filter, {});
    return res.status(200).json({ success: true, data: items });
  }

  /**
   * GET /api/wardrobe/recent?user_id=&limit= — newest items first.
   */
  async recentItems(req: Request, res: Response) {
    try {
      const user_id = req.query.user_id as string;
      const limit = req.query.limit ? Number(req.query.limit) : 10;
      const items = await wardrobeService.getRecentItems(user_id, limit);
      return res.status(200).json({ success: true, data: items });
    } catch (err: any) {
      return res.status(err.statusCode || 500).json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }

  /**
   * GET /api/wardrobe/favorites?user_id=&limit= — favourited items.
   */
  async favoriteItems(req: Request, res: Response) {
    try {
      const user_id = req.query.user_id as string;
      const limit = req.query.limit ? Number(req.query.limit) : undefined;
      const items = await wardrobeService.getFavoriteItems(user_id, limit);
      return res.status(200).json({ success: true, data: items });
    } catch (err: any) {
      return res.status(err.statusCode || 500).json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }

  /**
   * GET /api/wardrobe/:id — single item.
   */
  async getItem(req: Request, res: Response) {
    try {
      const item = await wardrobeService.getItem(String(req.params.id));
      return res.status(200).json({ success: true, data: item });
    } catch (err: any) {
      return res.status(err.statusCode || 500).json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }

  /**
   * DELETE /api/wardrobe/:id — body/query: user_id.
   */
  async deleteItem(req: Request, res: Response) {
    try {
      const user_id = (req.body.user_id || req.query.user_id) as string;
      await wardrobeService.deleteItem(String(req.params.id), user_id);
      return res.status(200).json({ success: true, message: 'Item removed' });
    } catch (err: any) {
      return res.status(err.statusCode || 500).json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }

  /**
   * PATCH /api/wardrobe/:id/wear — body: { user_id }. Increments wear count.
   */
  async markWorn(req: Request, res: Response) {
    try {
      const updated = await wardrobeService.markWorn(String(req.params.id), req.body.user_id);
      return res.status(200).json({ success: true, data: updated });
    } catch (err: any) {
      return res.status(err.statusCode || 500).json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }

  /**
   * PATCH /api/wardrobe/:id/favorite — body: { user_id, is_favorite }.
   */
  async toggleFavorite(req: Request, res: Response) {
    try {
      const itemId = String(req.params.id);
      const { user_id, is_favorite } = req.body;
      const updated = await wardrobeService.setFavorite(itemId, user_id, Boolean(is_favorite));
      return res.status(200).json({ success: true, data: updated });
    } catch (err: any) {
      return res.status(err.statusCode || 500).json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }
}
