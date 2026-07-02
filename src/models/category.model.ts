import mongoose, { Document, Schema } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

const CategorySchema = new Schema(
  {
    category_id: { type: String, required: true, unique: true, default: () => uuidv4() },
    user_id: { type: String, required: false, default: null },
    name: { type: String, required: true },
    subcategories: { type: [String], default: [] },
  },
  { timestamps: true },
);

export interface ICategory extends Document {
  category_id: string;
  user_id?: string | null;
  name: string;
  subcategories: string[];
  createdAt: Date;
  updatedAt: Date;
}

export const CategoryModel = mongoose.model<ICategory>('Category', CategorySchema);
