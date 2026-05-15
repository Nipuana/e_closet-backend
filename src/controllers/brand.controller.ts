import { Request, Response } from 'express';
import { BrandService } from '../services/brand.service';

const service = new BrandService();

export class BrandController {
  async listBrands(req: Request, res: Response) {
    try {
      const userId = req.query.user_id as string | undefined;
      const data = await service.listBrands(userId);
      return res.status(200).json({ success: true, data });
    } catch (err: any) {
      return res.status(err.statusCode || 500).json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }

  async createBrand(req: Request, res: Response) {
    try {
      const { user_id, name } = req.body;
      const brand = await service.createBrand(user_id || null, name);
      return res.status(201).json({ success: true, data: brand });
    } catch (err: any) {
      return res.status(err.statusCode || 500).json({ success: false, message: err.message || 'Internal Server Error' });
    }
  }
}
