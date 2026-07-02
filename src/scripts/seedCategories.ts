import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ override: true });
import { CategoryModel } from '../models/category.model';
import { MONGO_URI } from '../config/db_config';

const defaults = [
  { name: 'Outerwear', subcategories: ['Blazer', 'Coat', 'Jacket', 'Overcoat', 'Trench', 'Parka'] },
  { name: 'Tops', subcategories: ['Shirt', 'T-shirt', 'Blouse', 'Tank', 'Polo', 'Henley'] },
  { name: 'Knitwear', subcategories: ['Sweater', 'Cardigan', 'Turtleneck', 'Vest'] },
  { name: 'Bottoms', subcategories: ['Jeans', 'Trousers', 'Chinos', 'Skirt', 'Shorts', 'Leggings'] },
  { name: 'Dresses', subcategories: ['Mini', 'Midi', 'Maxi', 'Slip', 'Shirt dress'] },
  { name: 'Suiting', subcategories: ['Suit jacket', 'Suit trousers', 'Waistcoat'] },
  { name: 'Footwear', subcategories: ['Sneakers', 'Boots', 'Sandals', 'Heels', 'Loafers', 'Flats'] },
  { name: 'Bags', subcategories: ['Tote', 'Crossbody', 'Backpack', 'Clutch', 'Shoulder bag'] },
  { name: 'Accessories', subcategories: ['Hat', 'Scarf', 'Belt', 'Sunglasses', 'Jewellery', 'Gloves'] },
  { name: 'Activewear', subcategories: ['Top', 'Leggings', 'Shorts', 'Jacket'] },
  { name: 'Loungewear', subcategories: ['Hoodie', 'Sweatpants', 'Sleepwear', 'Robe'] },
  { name: 'Swimwear', subcategories: ['Swimsuit', 'Bikini', 'Trunks'] },
];

async function seed() {
  await mongoose.connect(MONGO_URI);
  for (const d of defaults) {
    const exists = await CategoryModel.findOne({ name: d.name, user_id: null });
    if (!exists) {
      await CategoryModel.create({ user_id: null, name: d.name, subcategories: d.subcategories });
      console.log('Seeded', d.name);
    }
  }
  await mongoose.disconnect();
}

seed().catch((err) => { console.error(err); process.exit(1); });
