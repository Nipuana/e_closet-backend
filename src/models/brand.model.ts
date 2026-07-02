import mongoose, { Document, Schema } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

const BrandSchema = new Schema(
  {
    brand_id: { type: String, required: true, unique: true, default: () => uuidv4() },
    // null => global preset brand; a user_id => that user's own brand.
    user_id: { type: String, required: false, default: null },
    name: { type: String, required: true },
  },
  { timestamps: true },
);

BrandSchema.index({ user_id: 1, name: 1 });

export interface IBrand extends Document {
  brand_id: string;
  user_id?: string | null;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export const BrandModel = mongoose.model<IBrand>('Brand', BrandSchema);
