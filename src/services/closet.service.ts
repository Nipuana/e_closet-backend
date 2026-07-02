import { HttpError } from '../errors/http-error';
import { ClosetRepository } from '../repositories/closet.repository';
import { IClosetLayout } from '../models/closet.model';

const closetRepository = new ClosetRepository();

export class ClosetService {
  /** Create a new wardrobe, or update an existing one when [layout_id] is given. */
  async saveLayout(data: Partial<IClosetLayout> & { layout_id?: string }): Promise<IClosetLayout> {
    if (!data.user_id) throw new HttpError(400, 'user_id is required');

    const payload: Partial<IClosetLayout> = { user_id: data.user_id };
    if (data.name !== undefined) payload.name = data.name;
    if (data.cabinet_type !== undefined) payload.cabinet_type = data.cabinet_type;
    if (data.finish !== undefined) payload.finish = data.finish;
    if (data.dimensions !== undefined) payload.dimensions = data.dimensions;
    if (data.zones !== undefined) payload.zones = data.zones;

    if (data.layout_id) {
      const updated = await closetRepository.updateLayout(data.layout_id, data.user_id, payload);
      if (updated) return updated;
      // Not found for this user — fall through and create a fresh one.
    }
    return closetRepository.createLayout(payload);
  }

  /** All wardrobes belonging to a user, newest first. */
  async listLayouts(userId: string): Promise<IClosetLayout[]> {
    if (!userId) throw new HttpError(400, 'user_id is required');
    return closetRepository.listLayoutsByUser(userId);
  }

  /** A single wardrobe by id (scoped to the user). */
  async getLayout(layoutId: string, userId: string): Promise<IClosetLayout | null> {
    if (!userId) throw new HttpError(400, 'user_id is required');
    return closetRepository.getLayoutById(layoutId, userId);
  }

  async deleteLayout(layoutId: string, userId: string): Promise<void> {
    if (!userId) throw new HttpError(400, 'user_id is required');
    const ok = await closetRepository.deleteLayout(layoutId, userId);
    if (!ok) throw new HttpError(404, 'Closet not found');
  }
}
