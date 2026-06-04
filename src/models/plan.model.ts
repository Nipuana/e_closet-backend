import mongoose, { Document, Schema } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

/**
 * A scheduled outfit — assigns an assembled outfit ("ensemble") to a calendar
 * day. Each plan carries its own reminder settings so the user can toggle a
 * notification on/off per plan, independently of every other plan.
 */
const PlanSchema = new Schema(
  {
    plan_id: { type: String, required: true, unique: true, default: () => uuidv4() },
    user_id: { type: String, required: true },
    outfit_id: { type: String, required: true },
    // The calendar day this outfit is planned for (stored at day granularity).
    date: { type: Date, required: true },
    // Optional label shown on the tile; falls back to the outfit's name.
    title: { type: String, required: false },
    note: { type: String, required: false },
    // Per-plan reminder controls — fully independent of other plans.
    reminder_enabled: { type: Boolean, default: true },
    reminder_at: { type: Date, required: false },
    // Marked once the user has worn the planned outfit.
    worn: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// A user can only plan a given outfit once per day.
PlanSchema.index({ user_id: 1, date: 1 });

export interface IPlan extends Document {
  plan_id: string;
  user_id: string;
  outfit_id: string;
  date: Date;
  title?: string;
  note?: string;
  reminder_enabled: boolean;
  reminder_at?: Date;
  worn: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const PlanModel = mongoose.model<IPlan>('Plan', PlanSchema);
