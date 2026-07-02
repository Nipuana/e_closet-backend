import mongoose, { Document, Schema } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

const WardrobeItemSchema = new Schema(
  {
    item_id: { type: String, required: true, unique: true, default: () => uuidv4() },
    user_id: { type: String, required: true },
    name: { type: String, required: false },
    category: { type: String, required: true },
    sub_category: { type: String, required: false },
    brand: { type: String, required: false },
    material: { type: String, required: false },
    color: { type: String, required: false },
    season: { type: String, required: false },
    // User-selected colours (named, from the swatch picker). Multi-colour items
    // simply carry more than one. Distinct from color_palette, which is the
    // palette auto-extracted from the photo.
    colors: { type: [String], required: false, default: [] },
    color_palette: { type: [String], required: false, default: [] },
    image_url: { type: String, required: false, default: '' },
    storage_location_id: { type: String, required: false },
    purchase_price: { type: Number, required: false },
    purchase_date: { type: Date, required: false },
    usage_count: { type: Number, default: 0 },
    tags: { type: [String], default: [] },
    is_favorite: { type: Boolean, default: false },
    is_archived: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// Indexes to keep the dashboard "Recently added" and "Favourites" feeds fast.
WardrobeItemSchema.index({ user_id: 1, createdAt: -1 });
WardrobeItemSchema.index({ user_id: 1, is_favorite: 1, updatedAt: -1 });

export interface IWardrobeItem extends Document {
  item_id: string;
  user_id: string;
  name?: string;
  category: string;
  sub_category?: string;
  brand?: string;
  material?: string;
  color?: string;
  season?: string;
  colors?: string[];
  color_palette?: string[];
  image_url: string;
  storage_location_id?: string;
  purchase_price?: number;
  purchase_date?: Date;
  usage_count: number;
  tags: string[];
  is_favorite: boolean;
  is_archived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const WardrobeItemModel = mongoose.model<IWardrobeItem>('WardrobeItem', WardrobeItemSchema);
