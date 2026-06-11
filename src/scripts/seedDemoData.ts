import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ override: true });
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import sharp from 'sharp';

import { MONGO_URI } from '../config/db_config';
import { WardrobeItemModel } from '../models/wardrobe.model';
import { OutfitModel } from '../models/outfit.model';
import { PlanModel } from '../models/plan.model';
import { AuthUserModel } from '../models/auth.model';

// The "aaa" demo account shown in the DB (riderramp@gmail.com).
const USER_ID = '6a3e56823543a72758c88012';
const SEED_TAG = 'seed';

const uploadsDir = path.join(process.cwd(), 'uploads', 'images');

// ── Garment catalogue ────────────────────────────────────────────────
interface SeedItem {
  name: string;
  category: string;
  brand: string;
  material: string;
  season: string;
  color: string;
  hex: string;
  price: number;
  favorite?: boolean;
}

const items: SeedItem[] = [
  { name: 'Camel Wool Coat', category: 'Outerwear', brand: 'Atelier Noor', material: 'Wool', season: 'Winter', color: 'Camel', hex: '#BFA179', price: 620, favorite: true },
  { name: 'Ivory Silk Blouse', category: 'Tops', brand: 'Maison Lume', material: 'Silk', season: 'All', color: 'Ivory', hex: '#F3ECE0', price: 180 },
  { name: 'Charcoal Cashmere Sweater', category: 'Knitwear', brand: 'Soren', material: 'Cashmere', season: 'Winter', color: 'Charcoal', hex: '#2A2A28', price: 310, favorite: true },
  { name: 'Tailored Trousers', category: 'Bottoms', brand: 'The Row', material: 'Wool', season: 'All', color: 'Slate', hex: '#3A3A38', price: 290 },
  { name: 'Terracotta Knit', category: 'Knitwear', brand: 'Arket', material: 'Merino', season: 'Autumn', color: 'Terracotta', hex: '#915A3C', price: 140 },
  { name: 'Leather Ankle Boots', category: 'Footwear', brand: 'Lemaire', material: 'Leather', season: 'All', color: 'Ink', hex: '#1A1A18', price: 415, favorite: true },
  { name: 'Navy Wide-Leg Jeans', category: 'Bottoms', brand: "Levi's", material: 'Denim', season: 'All', color: 'Navy', hex: '#2E3640', price: 120 },
  { name: 'Linen Shirt', category: 'Tops', brand: 'COS', material: 'Linen', season: 'Summer', color: 'Linen', hex: '#E6DDCD', price: 90 },
  { name: 'Sage Overshirt', category: 'Outerwear', brand: 'Everlane', material: 'Cotton', season: 'Spring', color: 'Sage', hex: '#9CA98C', price: 160 },
  { name: 'Sand Pleated Skirt', category: 'Bottoms', brand: 'Aritzia', material: 'Viscose', season: 'Summer', color: 'Sand', hex: '#D8CDBA', price: 110 },
  { name: 'Oat Cardigan', category: 'Knitwear', brand: 'Uniqlo', material: 'Cotton', season: 'Autumn', color: 'Oat', hex: '#CDBFA6', price: 75 },
  { name: 'Black Slip Dress', category: 'Dresses', brand: 'Reformation', material: 'Satin', season: 'All', color: 'Black', hex: '#141414', price: 175, favorite: true },
];

// Outfits reference item names; resolved to ids after items are created.
const outfits: { name: string; items: string[] }[] = [
  { name: 'Sunday Editorial', items: ['Camel Wool Coat', 'Charcoal Cashmere Sweater', 'Tailored Trousers', 'Leather Ankle Boots'] },
  { name: 'Quiet Morning', items: ['Linen Shirt', 'Navy Wide-Leg Jeans', 'Leather Ankle Boots'] },
  { name: 'Studio Day', items: ['Ivory Silk Blouse', 'Tailored Trousers', 'Oat Cardigan'] },
  { name: 'Gallery Opening', items: ['Black Slip Dress', 'Camel Wool Coat', 'Leather Ankle Boots'] },
];

// ── Image generation (designed tiles via sharp, no AI) ───────────────
function slug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function escapeXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const hx = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');

/** Darken a hex by factor f (<1 darker). */
function shade(hex: string, f: number): string {
  const h = hex.replace('#', '');
  return `#${hx(parseInt(h.slice(0, 2), 16) * f)}${hx(parseInt(h.slice(2, 4), 16) * f)}${hx(parseInt(h.slice(4, 6), 16) * f)}`;
}

/** Mix a hex toward white by t (0..1). */
function mixWhite(hex: string, t: number): string {
  const h = hex.replace('#', '');
  const f = (i: number) => {
    const v = parseInt(h.slice(i, i + 2), 16);
    return v + (255 - v) * t;
  };
  return `#${hx(f(0))}${hx(f(2))}${hx(f(4))}`;
}

interface Tone {
  base: string;
  line: string;
  dark: string;
  light: string;
}

/** Decide which garment illustration fits an item. */
function garmentKind(item: SeedItem): keyof typeof garments {
  const n = item.name.toLowerCase();
  if (n.includes('coat')) return 'coat';
  if (n.includes('boot') || item.category === 'Footwear') return 'boots';
  if (n.includes('dress') || item.category === 'Dresses') return 'dress';
  if (n.includes('skirt')) return 'skirt';
  if (n.includes('trouser') || n.includes('jean') || n.includes('pant') || item.category === 'Bottoms') return 'trousers';
  if (n.includes('cardigan')) return 'cardigan';
  if (n.includes('sweater') || n.includes('knit') || item.category === 'Knitwear') return 'sweater';
  return 'shirt';
}

// ── Flat-lay garment illustrations (vector, rendered to PNG) ──────────
const garments = {
  coat: (c: Tone) => `
    <g stroke="${c.line}" stroke-width="4" stroke-linejoin="round">
      <path d="M212,232 L150,262 L176,500 L236,488 Z" fill="${c.base}"/>
      <path d="M388,232 L450,262 L424,500 L364,488 Z" fill="${c.base}"/>
      <path d="M212,226 Q300,206 388,226 L418,662 Q300,690 182,662 Z" fill="${c.base}"/>
    </g>
    <path d="M300,214 L252,226 L296,430 Z" fill="${c.dark}"/>
    <path d="M300,214 L348,226 L304,430 Z" fill="${c.dark}"/>
    <path d="M256,226 Q300,196 344,226 L330,250 Q300,224 270,250 Z" fill="${c.dark}" stroke="${c.line}" stroke-width="2"/>
    <rect x="186" y="438" width="228" height="20" rx="4" fill="${c.dark}"/>
    <g fill="${c.light}">
      <circle cx="285" cy="300" r="6"/><circle cx="285" cy="345" r="6"/><circle cx="285" cy="390" r="6"/>
      <circle cx="315" cy="300" r="6"/><circle cx="315" cy="345" r="6"/><circle cx="315" cy="390" r="6"/>
    </g>`,
  shirt: (c: Tone) => `
    <g stroke="${c.line}" stroke-width="4" stroke-linejoin="round">
      <path d="M225,250 L165,280 L188,430 L240,415 Z" fill="${c.base}"/>
      <path d="M375,250 L435,280 L412,430 L360,415 Z" fill="${c.base}"/>
      <path d="M225,245 Q300,230 375,245 L388,600 Q300,620 212,600 Z" fill="${c.base}"/>
    </g>
    <path d="M300,252 L262,238 L300,300 L338,238 Z" fill="${c.light}" stroke="${c.line}" stroke-width="2"/>
    <line x1="300" y1="300" x2="300" y2="595" stroke="${c.dark}" stroke-width="2"/>
    <g fill="${c.dark}"><circle cx="300" cy="340" r="4"/><circle cx="300" cy="385" r="4"/><circle cx="300" cy="430" r="4"/><circle cx="300" cy="475" r="4"/><circle cx="300" cy="520" r="4"/></g>`,
  sweater: (c: Tone) => `
    <g stroke="${c.line}" stroke-width="4" stroke-linejoin="round">
      <path d="M222,250 L150,300 L185,470 L245,448 Z" fill="${c.base}"/>
      <path d="M378,250 L450,300 L415,470 L355,448 Z" fill="${c.base}"/>
      <path d="M225,250 Q300,232 375,250 L382,600 Q300,618 218,600 Z" fill="${c.base}"/>
      <path d="M262,250 Q300,276 338,250" fill="none" stroke-width="6"/>
    </g>
    <g fill="none" stroke="${c.dark}" stroke-width="3">
      <line x1="168" y1="452" x2="202" y2="444"/><line x1="432" y1="452" x2="398" y2="444"/>
      <line x1="222" y1="596" x2="378" y2="596"/>
    </g>`,
  cardigan: (c: Tone) => `
    <g stroke="${c.line}" stroke-width="4" stroke-linejoin="round">
      <path d="M222,250 L150,300 L185,470 L245,448 Z" fill="${c.base}"/>
      <path d="M378,250 L450,300 L415,470 L355,448 Z" fill="${c.base}"/>
      <path d="M225,250 Q300,238 300,252 L300,605 Q258,612 218,600 Z" fill="${c.base}"/>
      <path d="M375,250 Q300,238 300,252 L300,605 Q342,612 382,600 Z" fill="${c.base}"/>
    </g>
    <line x1="300" y1="252" x2="300" y2="605" stroke="${c.dark}" stroke-width="2"/>
    <g fill="${c.dark}"><circle cx="300" cy="300" r="5"/><circle cx="300" cy="345" r="5"/><circle cx="300" cy="390" r="5"/><circle cx="300" cy="435" r="5"/><circle cx="300" cy="480" r="5"/></g>`,
  trousers: (c: Tone) => `
    <g stroke="${c.line}" stroke-width="4" stroke-linejoin="round">
      <path d="M228,248 L292,248 L300,660 L250,660 L238,420 Z" fill="${c.base}"/>
      <path d="M372,248 L308,248 L300,660 L350,660 L362,420 Z" fill="${c.base}"/>
    </g>
    <rect x="222" y="206" width="156" height="28" rx="5" fill="${c.dark}"/>
    <line x1="300" y1="250" x2="300" y2="655" stroke="${c.dark}" stroke-width="2"/>`,
  skirt: (c: Tone) => `
    <path d="M250,252 L350,252 L420,620 Q300,652 180,620 Z" fill="${c.base}" stroke="${c.line}" stroke-width="4" stroke-linejoin="round"/>
    <rect x="248" y="236" width="104" height="24" rx="5" fill="${c.dark}"/>
    <g stroke="${c.dark}" stroke-width="2" opacity="0.6">
      <line x1="262" y1="272" x2="226" y2="612"/><line x1="285" y1="272" x2="272" y2="628"/>
      <line x1="315" y1="272" x2="328" y2="628"/><line x1="338" y1="272" x2="374" y2="612"/>
    </g>`,
  boots: (c: Tone) => {
    const boot = (dx: number) => `
      <path d="M${dx + 30},30 L${dx + 95},30 L${dx + 100},150 L${dx + 180},155 Q${dx + 196},157 ${dx + 196},173 L${dx + 196},196 L${dx + 40},196 L${dx + 24},158 Z"
            fill="${c.base}" stroke="${c.line}" stroke-width="4" stroke-linejoin="round"/>
      <rect x="${dx + 36}" y="196" width="162" height="14" rx="3" fill="${c.dark}"/>
      <line x1="${dx + 30}" y1="62" x2="${dx + 95}" y2="62" stroke="${c.dark}" stroke-width="3"/>`;
    return `<g transform="translate(88,300) scale(0.95)">${boot(0)}${boot(210)}</g>`;
  },
  dress: (c: Tone) => `
    <g stroke="${c.line}" stroke-width="3" fill="none">
      <path d="M270,252 Q274,202 286,198"/>
      <path d="M330,252 Q326,202 314,198"/>
    </g>
    <path d="M262,252 L338,252 L330,360 L398,662 Q300,690 202,662 L270,360 Z" fill="${c.base}" stroke="${c.line}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M262,252 Q300,238 338,252 Q300,270 262,252 Z" fill="${c.dark}"/>
    <line x1="300" y1="270" x2="300" y2="655" stroke="${c.dark}" stroke-width="2" opacity="0.5"/>`,
} as const;

/** A flat-lay illustration of the garment on a soft studio surface, with labels. */
async function makeTile(item: SeedItem, file: string): Promise<void> {
  const c: Tone = {
    base: item.hex,
    line: shade(item.hex, 0.55),
    dark: shade(item.hex, 0.78),
    light: mixWhite(item.hex, 0.38),
  };
  const art = garments[garmentKind(item)](c);
  const svg = `
<svg width="600" height="800" viewBox="0 0 600 800" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="bg" cx="50%" cy="40%" r="78%">
      <stop offset="0%" stop-color="#F4EFE7"/>
      <stop offset="100%" stop-color="#E6DFD3"/>
    </radialGradient>
  </defs>
  <rect width="600" height="800" fill="url(#bg)"/>
  <ellipse cx="300" cy="704" rx="186" ry="30" fill="#000000" opacity="0.06"/>
  ${art}
  <text x="40" y="68" font-family="Georgia, 'Times New Roman', serif" font-size="22"
        letter-spacing="3" fill="#2A2A28" opacity="0.65">${escapeXml(item.category.toUpperCase())}</text>
  <text x="40" y="726" font-family="Georgia, 'Times New Roman', serif" font-size="38"
        fill="#2A2A28">${escapeXml(item.name)}</text>
  <text x="40" y="762" font-family="Georgia, 'Times New Roman', serif" font-size="21"
        fill="#2A2A28" opacity="0.65">${escapeXml(item.brand)}</text>
</svg>`;
  await sharp(Buffer.from(svg)).png().toFile(file);
}

async function seed() {
  await mongoose.connect(MONGO_URI);

  const user = await AuthUserModel.findById(USER_ID).exec();
  console.log(
    user
      ? `Seeding demo data for ${user.username} <${user.email}> (${USER_ID})`
      : `WARNING: no user with id ${USER_ID} — seeding anyway`,
  );

  fs.mkdirSync(uploadsDir, { recursive: true });

  // Idempotent: clear previously seeded demo data for this user.
  await WardrobeItemModel.deleteMany({ user_id: USER_ID, tags: SEED_TAG }).exec();
  await OutfitModel.deleteMany({ user_id: USER_ID }).exec();
  await PlanModel.deleteMany({ user_id: USER_ID }).exec();

  // 1) Wardrobe items + their images.
  const idByName: Record<string, string> = {};
  for (const item of items) {
    const fileName = `seed-${slug(item.name)}.png`;
    const filePath = path.join(uploadsDir, fileName);
    await makeTile(item, filePath);

    const itemId = uuidv4();
    idByName[item.name] = itemId;
    await WardrobeItemModel.create({
      item_id: itemId,
      user_id: USER_ID,
      name: item.name,
      category: item.category,
      brand: item.brand,
      material: item.material,
      season: item.season,
      color: item.color,
      colors: [item.color],
      color_palette: [item.hex],
      image_url: `/uploads/images/${fileName}`,
      purchase_price: item.price,
      usage_count: Math.floor(Math.random() * 30),
      tags: [SEED_TAG],
      is_favorite: item.favorite ?? false,
    });
    console.log('  · item', item.name);
  }

  // 2) Outfits.
  const outfitIdByName: Record<string, string> = {};
  for (const o of outfits) {
    const outfitId = uuidv4();
    outfitIdByName[o.name] = outfitId;
    await OutfitModel.create({
      outfit_id: outfitId,
      user_id: USER_ID,
      name: o.name,
      items: o.items.map((n) => idByName[n]).filter(Boolean),
      is_favorite: o.name === 'Sunday Editorial',
    });
    console.log('  · outfit', o.name);
  }

  // 3) Plans — schedule outfits relative to today.
  const dayAt = (offset: number, hour: number) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    d.setHours(hour, 0, 0, 0);
    return d;
  };
  const planSpecs = [
    { outfit: 'Sunday Editorial', dateOffset: 0, reminder: true, reminderHour: 8, worn: false },
    { outfit: 'Quiet Morning', dateOffset: 2, reminder: true, reminderHour: 7, worn: false },
    { outfit: 'Gallery Opening', dateOffset: 5, reminder: false, reminderHour: 8, worn: false },
    { outfit: 'Studio Day', dateOffset: -3, reminder: false, reminderHour: 8, worn: true },
  ];
  for (const p of planSpecs) {
    const outfitId = outfitIdByName[p.outfit];
    if (!outfitId) continue;
    const date = dayAt(p.dateOffset, 0);
    await PlanModel.create({
      plan_id: uuidv4(),
      user_id: USER_ID,
      outfit_id: outfitId,
      date,
      reminder_enabled: p.reminder,
      reminder_at: p.reminder ? dayAt(p.dateOffset, p.reminderHour) : undefined,
      worn: p.worn,
    });
    console.log('  · plan', p.outfit, '→', date.toDateString());
  }

  console.log(`\nDone: ${items.length} items, ${outfits.length} outfits, ${planSpecs.length} plans.`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
