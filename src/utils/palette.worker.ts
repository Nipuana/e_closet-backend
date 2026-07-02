import fs from 'fs/promises';
import path from 'path';
import sharp from 'sharp';
// @ts-ignore
const Vibrant = require('node-vibrant');
import { WardrobeRepository } from '../repositories/wardrobe.repository';

const repo = new WardrobeRepository();

type Job = { imagePath: string; itemId: string };
const queue: Job[] = [];
let processing = false;

export function enqueuePaletteJob(imagePath: string, itemId: string) {
  queue.push({ imagePath, itemId });
  processQueue();
}

async function processQueue() {
  if (processing) return;
  processing = true;

  while (queue.length > 0) {
    const job = queue.shift()!;
    try {
      const buffer = await fs.readFile(job.imagePath);
      // resize to speed up
      const resized = await sharp(buffer).resize(300, 300, { fit: 'inside' }).toBuffer();
      const palette = await Vibrant.from(resized).getPalette();
      const colors: string[] = [];
      for (const swatchKey of Object.keys(palette)) {
        const swatch = (palette as any)[swatchKey];
        if (swatch && swatch.getHex) colors.push(swatch.getHex());
      }
      // persist
      await repo.updateItemById(job.itemId, { color_palette: colors });
    } catch (err) {
      console.error('Palette job failed for', job.itemId, err);
    }
  }

  processing = false;
}
