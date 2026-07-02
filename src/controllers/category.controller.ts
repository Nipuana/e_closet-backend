import { Request, Response } from 'express';
import { CategoryRepository } from '../repositories/category.repository';

const repo = new CategoryRepository();

export class CategoryController {
  async listCategories(req: Request, res: Response) {
    try {
      const userId = req.query.user_id as string | undefined;
      const categories = userId ? await repo.getUserCategories(userId) : await repo.getGlobalCategories();
      return res.status(200).json({ success: true, data: categories });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }

  async createCategory(req: Request, res: Response) {
    try {
      const { user_id, name, subcategories } = req.body;
      if (!name) return res.status(400).json({ success: false, message: 'name is required' });
      const cat = await repo.createCategory({ user_id: user_id || null, name, subcategories: subcategories || [] } as any);
      return res.status(201).json({ success: true, data: cat });
    } catch (err: any) {
      return res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }
}
