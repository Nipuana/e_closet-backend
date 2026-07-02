import { HttpError } from '../errors/http-error';
import { WardrobeRepository } from '../repositories/wardrobe.repository';

const wardrobeRepository = new WardrobeRepository();

export interface DashboardOverview {
  total_pieces: number;
  wears_per_week: number;
  avg_cost_per_wear: number;
}

export class AnalyticsService {
  /**
   * Headline dashboard stats: piece count, weekly wear rate, and average
   * cost-per-wear across the user's (non-archived) wardrobe.
   */
  async getOverview(userId: string): Promise<DashboardOverview> {
    if (!userId) {
      throw new HttpError(400, 'user_id is required');
    }

    const items = await wardrobeRepository.listItems(
      { user_id: userId, is_archived: false },
      {},
    );

    let totalWears = 0;
    const costsPerWear: number[] = [];
    let earliest: Date | null = null;

    for (const item of items as any[]) {
      totalWears += item.usage_count || 0;
      if (item.purchase_price && item.usage_count > 0) {
        costsPerWear.push(item.purchase_price / item.usage_count);
      }
      const created = item.createdAt ? new Date(item.createdAt) : null;
      if (created && (!earliest || created < earliest)) {
        earliest = created;
      }
    }

    const avgCpw = costsPerWear.length
      ? costsPerWear.reduce((a, b) => a + b, 0) / costsPerWear.length
      : 0;

    const weeksActive = earliest
      ? Math.max(1, Math.ceil((Date.now() - earliest.getTime()) / (7 * 24 * 60 * 60 * 1000)))
      : 1;

    return {
      total_pieces: items.length,
      wears_per_week: Math.round(totalWears / weeksActive),
      avg_cost_per_wear: Number(avgCpw.toFixed(2)),
    };
  }
}
