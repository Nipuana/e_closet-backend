import express from 'express';
import path from 'path';
import authRoutes from './routes/auth.route';
import wardrobeRoutes from './routes/wardrobe.route';
import categoryRoutes from './routes/category.route';
import outfitRoutes from './routes/outfit.route';
import planRoutes from './routes/plan.route';
import closetRoutes from './routes/closet.route';
import analyticsRoutes from './routes/analytics.route';
import brandRoutes from './routes/brand.route';

const app = express();

app.use(express.json());

// Serve uploaded item images (e.g. /uploads/images/<file>.png).
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.get('/health', (_request, response) => {
  response.status(200).json({ status: 'ok' });
});

app.get('/', (_request, response) => {
  response.status(200).json({ message: 'E-Closet backend is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/wardrobe', wardrobeRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/outfits', outfitRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/closet', closetRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/brands', brandRoutes);

export default app;