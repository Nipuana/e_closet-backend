import { OutfitModel, IOutfit } from '../models/outfit.model';

export class OutfitRepository {
  async createOutfit(data: Partial<IOutfit>): Promise<IOutfit> {
    const o = new OutfitModel(data);
    await o.save();
    return o;
  }

  async getOutfitById(outfitId: string): Promise<IOutfit | null> {
    return OutfitModel.findOne({ outfit_id: outfitId }).exec();
  }

  async updateOutfitById(outfitId: string, data: Partial<IOutfit>): Promise<IOutfit | null> {
    return OutfitModel.findOneAndUpdate({ outfit_id: outfitId }, data, { new: true }).exec();
  }

  async listOutfits(filter: any = {}, options: any = {}): Promise<IOutfit[]> {
    const query = OutfitModel.find(filter);
    if (options.limit) query.limit(options.limit);
    if (options.skip) query.skip(options.skip);
    return query.exec();
  }

  async deleteOutfit(outfitId: string, userId: string): Promise<boolean> {
    const res = await OutfitModel.deleteOne({ outfit_id: outfitId, user_id: userId }).exec();
    return (res.deletedCount ?? 0) > 0;
  }
}
