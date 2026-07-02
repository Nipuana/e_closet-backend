import { HttpError } from '../errors/http-error';
import { WardrobeRepository } from '../repositories/wardrobe.repository';
import { IWardrobeItem } from '../models/wardrobe.model';

const wardrobeRepository = new WardrobeRepository();

export class WardrobeService {
  /**
   * Recently added wardrobe items for the dashboard "Recently added" section.
   */
  async getRecentItems(userId: string, limit = 10): Promise<IWardrobeItem[]> {
    if (!userId) {
      throw new HttpError(400, 'user_id is required');
    }
    const safeLimit = Math.min(Math.max(limit, 1), 50);
    return wardrobeRepository.listRecentItems(userId, safeLimit);
  }

  /**
   * Favourited wardrobe items for the dashboard "Favourites" section.
   */
  async getFavoriteItems(userId: string, limit?: number): Promise<IWardrobeItem[]> {
    if (!userId) {
      throw new HttpError(400, 'user_id is required');
    }
    const safeLimit = limit ? Math.min(Math.max(limit, 1), 100) : undefined;
    return wardrobeRepository.listFavoriteItems(userId, safeLimit);
  }

  /** Fetch a single item by id. */
  async getItem(itemId: string): Promise<IWardrobeItem> {
    if (!itemId) {
      throw new HttpError(400, 'item id is required');
    }
    const item = await wardrobeRepository.getItemById(itemId);
    if (!item) {
      throw new HttpError(404, 'Wardrobe item not found');
    }
    return item;
  }

  /** Delete an item (owner-scoped). */
  async deleteItem(itemId: string, userId: string): Promise<void> {
    if (!itemId) throw new HttpError(400, 'item id is required');
    if (!userId) throw new HttpError(400, 'user_id is required');

    const deleted = await wardrobeRepository.deleteItem(itemId, userId);
    if (!deleted) {
      throw new HttpError(404, 'Wardrobe item not found');
    }
  }

  /** Increment an item's wear count (owner-scoped). */
  async markWorn(itemId: string, userId: string): Promise<IWardrobeItem> {
    if (!itemId) throw new HttpError(400, 'item id is required');
    if (!userId) throw new HttpError(400, 'user_id is required');

    const updated = await wardrobeRepository.markWorn(itemId, userId);
    if (!updated) {
      throw new HttpError(404, 'Wardrobe item not found');
    }
    return updated;
  }

  /**
   * Mark / unmark an item as favourite. Ownership is enforced via user_id.
   */
  async setFavorite(itemId: string, userId: string, isFavorite: boolean): Promise<IWardrobeItem> {
    if (!itemId) {
      throw new HttpError(400, 'item id is required');
    }
    if (!userId) {
      throw new HttpError(400, 'user_id is required');
    }

    const updated = await wardrobeRepository.setFavorite(itemId, userId, isFavorite);
    if (!updated) {
      throw new HttpError(404, 'Wardrobe item not found');
    }
    return updated;
  }
}
