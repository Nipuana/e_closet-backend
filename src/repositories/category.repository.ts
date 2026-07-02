import { CategoryModel, ICategory } from '../models/category.model';

export class CategoryRepository {
  async createCategory(data: Partial<ICategory>): Promise<ICategory> {
    const c = new CategoryModel(data);
    await c.save();
    return c;
  }

  async getGlobalCategories(): Promise<ICategory[]> {
    return CategoryModel.find({ user_id: null }).exec();
  }

  async getUserCategories(userId: string): Promise<ICategory[]> {
    return CategoryModel.find({ $or: [{ user_id: null }, { user_id: userId }] }).exec();
  }

  async findCategoryByName(userId: string | null, name: string): Promise<ICategory | null> {
    return CategoryModel.findOne({ name, $or: [{ user_id: null }, { user_id: userId }] }).exec();
  }
}
