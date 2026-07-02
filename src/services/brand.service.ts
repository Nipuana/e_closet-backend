import { HttpError } from '../errors/http-error';
import { BrandRepository } from '../repositories/brand.repository';
import { IBrand } from '../models/brand.model';

const brandRepository = new BrandRepository();

export class BrandService {
  /** Brands available to a user (global presets + their own), or just presets. */
  async listBrands(userId?: string): Promise<IBrand[]> {
    return userId
      ? brandRepository.getBrandsForUser(userId)
      : brandRepository.getGlobalBrands();
  }

  /** Create a user brand; returns the existing one if the name already exists. */
  async createBrand(userId: string | null, name: string): Promise<IBrand> {
    const trimmed = (name || '').trim();
    if (!trimmed) {
      throw new HttpError(400, 'name is required');
    }
    const existing = await brandRepository.findByName(userId, trimmed);
    if (existing) return existing;
    return brandRepository.createBrand({ user_id: userId || null, name: trimmed });
  }
}
