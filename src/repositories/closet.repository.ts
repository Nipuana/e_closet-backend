import { ClosetModel, IClosetLayout } from '../models/closet.model';

export class ClosetRepository {
  async createLayout(data: Partial<IClosetLayout>): Promise<IClosetLayout> {
    const c = new ClosetModel(data);
    await c.save();
    return c;
  }

  async updateLayout(
    layoutId: string,
    userId: string,
    data: Partial<IClosetLayout>,
  ): Promise<IClosetLayout | null> {
    return ClosetModel.findOneAndUpdate(
      { layout_id: layoutId, user_id: userId },
      { $set: data },
      { new: true },
    ).exec();
  }

  async listLayoutsByUser(userId: string): Promise<IClosetLayout[]> {
    return ClosetModel.find({ user_id: userId }).sort({ updatedAt: -1 }).exec();
  }

  async getLayoutById(layoutId: string, userId: string): Promise<IClosetLayout | null> {
    return ClosetModel.findOne({ layout_id: layoutId, user_id: userId }).exec();
  }

  async deleteLayout(layoutId: string, userId: string): Promise<boolean> {
    const res = await ClosetModel.deleteOne({ layout_id: layoutId, user_id: userId }).exec();
    return (res.deletedCount ?? 0) > 0;
  }
}
