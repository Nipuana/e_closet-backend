import mongoose, { Document, Schema } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

const ClosetSchema = new Schema(
  {
    layout_id: { type: String, required: true, unique: true, default: () => uuidv4() },
    user_id: { type: String, required: true },
    name: { type: String, required: false, default: 'My Closet' },
    cabinet_type: { type: String, enum: ['Single', 'Double', 'Triple'], required: false, default: 'Double' },
    finish: { type: String, enum: ['Natural', 'Walnut', 'Bone', 'Ink', 'Sage'], required: false, default: 'Natural' },
    // dimensions = { cols, rows }; zones = 2D array of module ids — the grid of
    // cabinet modules the user arranged to mirror their real closet.
    dimensions: { type: Schema.Types.Mixed, required: false },
    zones: { type: Schema.Types.Mixed, required: false },
  },
  { timestamps: true },
);

export interface IClosetLayout extends Document {
  layout_id: string;
  user_id: string;
  name?: string;
  cabinet_type: 'Single' | 'Double' | 'Triple';
  finish: 'Natural' | 'Walnut' | 'Bone' | 'Ink' | 'Sage';
  dimensions?: any;
  zones?: any;
  createdAt: Date;
  updatedAt: Date;
}

export const ClosetModel = mongoose.model<IClosetLayout>('ClosetLayout', ClosetSchema);
