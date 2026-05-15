import { BrandModel, IBrand } from '../models/brand.model';

export class BrandRepository {
  /** Global presets only. */
  async getGlobalBrands(): Promise<IBrand[]> {
    return BrandModel.find({ user_id: null }).sort({ name: 1 }).exec();
  }

  /** Global presets + the given user's own brands. */
  async getBrandsForUser(userId: string): Promise<IBrand[]> {
    return BrandModel.find({ $or: [{ user_id: null }, { user_id: userId }] })
      .sort({ name: 1 })
      .exec();
  }

  async findByName(userId: string | null, name: string): Promise<IBrand | null> {
    return BrandModel.findOne({ name, $or: [{ user_id: null }, { user_id: userId }] }).exec();
  }

  async createBrand(data: Partial<IBrand>): Promise<IBrand> {
    const brand = new BrandModel(data);
    await brand.save();
    return brand;
  }
}
