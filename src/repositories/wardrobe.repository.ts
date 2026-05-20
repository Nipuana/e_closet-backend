import { WardrobeItemModel, IWardrobeItem } from '../models/wardrobe.model';

export class WardrobeRepository {
  async createItem(data: Partial<IWardrobeItem>): Promise<IWardrobeItem> {
    const item = new WardrobeItemModel(data);
    await item.save();
    return item;
  }

  async getItemById(itemId: string): Promise<IWardrobeItem | null> {
    return WardrobeItemModel.findOne({ item_id: itemId });
  }

  /** Delete an item scoped to its owner; returns the removed doc or null. */
  async deleteItem(itemId: string, userId: string): Promise<IWardrobeItem | null> {
    return WardrobeItemModel.findOneAndDelete({ item_id: itemId, user_id: userId }).exec();
  }

  /** Increment a single item's wear count (owner-scoped); returns updated doc. */
  async markWorn(itemId: string, userId: string): Promise<IWardrobeItem | null> {
    return WardrobeItemModel.findOneAndUpdate(
      { item_id: itemId, user_id: userId },
      { $inc: { usage_count: 1 } },
      { new: true },
    ).exec();
  }

  async updateItemById(itemId: string, data: Partial<IWardrobeItem>): Promise<IWardrobeItem | null> {
    return WardrobeItemModel.findOneAndUpdate({ item_id: itemId }, data, { new: true });
  }

  async listItems(filter: any = {}, options: any = {}): Promise<IWardrobeItem[]> {
    const query = WardrobeItemModel.find(filter);
    if (options.sort) query.sort(options.sort);
    if (options.limit) query.limit(options.limit);
    if (options.skip) query.skip(options.skip);
    return query.exec();
  }

  /**
   * Most recently added (non-archived) items for a user, newest first.
   */
  async listRecentItems(userId: string, limit = 10): Promise<IWardrobeItem[]> {
    return WardrobeItemModel.find({ user_id: userId, is_archived: false })
      .sort({ createdAt: -1 })
      .limit(limit)
      .exec();
  }

  /**
   * Favourited (non-archived) items for a user, most recently favourited first.
   */
  async listFavoriteItems(userId: string, limit?: number): Promise<IWardrobeItem[]> {
    const query = WardrobeItemModel.find({ user_id: userId, is_favorite: true, is_archived: false })
      .sort({ updatedAt: -1 });
    if (limit) query.limit(limit);
    return query.exec();
  }

  /**
   * Set the favourite flag on a single item, scoped to its owner.
   */
  async setFavorite(itemId: string, userId: string, isFavorite: boolean): Promise<IWardrobeItem | null> {
    return WardrobeItemModel.findOneAndUpdate(
      { item_id: itemId, user_id: userId },
      { is_favorite: isFavorite },
      { new: true },
    ).exec();
  }

  async getItemsByIds(itemIds: string[]): Promise<IWardrobeItem[]> {
    if (!itemIds || itemIds.length === 0) return [];
    return WardrobeItemModel.find({ item_id: { $in: itemIds } }).exec();
  }

  async incrementUsageCounts(itemIds: string[]): Promise<void> {
    if (!itemIds || itemIds.length === 0) return;
    await Promise.all(itemIds.map((id) =>
      WardrobeItemModel.findOneAndUpdate({ item_id: id }, { $inc: { usage_count: 1 } }).exec()
    ));
  }
}
