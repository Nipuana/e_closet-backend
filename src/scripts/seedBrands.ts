import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ override: true });
import { BrandModel } from '../models/brand.model';
import { MONGO_URI } from '../config/db_config';

// Global preset brands (user_id: null). Users can add their own on top.
const defaults = [
  // High street
  'Uniqlo', 'Zara', 'H&M', 'COS', 'Arket', 'Mango', 'Massimo Dutti',
  'Gap', 'Banana Republic', 'J.Crew', 'Aritzia', 'Reformation', 'Everlane',
  // Denim & sport
  'Levi\'s', 'Nike', 'Adidas', 'New Balance', 'Lululemon', 'Patagonia', 'The North Face',
  // Contemporary / luxury
  'Acne Studios', 'The Row', 'Ralph Lauren', 'Tommy Hilfiger', 'Calvin Klein',
  'Gucci', 'Prada', 'Bottega Veneta', 'Loewe', 'Burberry',
];

async function seed() {
  await mongoose.connect(MONGO_URI);
  for (const name of defaults) {
    const exists = await BrandModel.findOne({ name, user_id: null });
    if (!exists) {
      await BrandModel.create({ user_id: null, name });
      console.log('Seeded brand', name);
    }
  }
  await mongoose.disconnect();
}

seed().catch((err) => { console.error(err); process.exit(1); });
