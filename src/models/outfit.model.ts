import mongoose, { Document, Schema } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

const OutfitSchema = new Schema(
  {
    outfit_id: { type: String, required: true, unique: true, default: () => uuidv4() },
    user_id: { type: String, required: true },
    name: { type: String, required: true },
    items: { type: [String], default: [] },
    last_worn: { type: Date, required: false },
    is_favorite: { type: Boolean, default: false },
    seasonal_tag: { type: String, enum: ['Spring', 'Summer', 'Fall', 'Winter'], required: false },
  },
  { timestamps: true },
);

export interface IOutfit extends Document {
  outfit_id: string;
  user_id: string;
  name: string;
  items: string[];
  last_worn?: Date;
  is_favorite: boolean;
  seasonal_tag?: 'Spring' | 'Summer' | 'Fall' | 'Winter';
  createdAt: Date;
  updatedAt: Date;
}

export const OutfitModel = mongoose.model<IOutfit>('Outfit', OutfitSchema);
