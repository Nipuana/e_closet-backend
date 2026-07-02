import dotenv from 'dotenv';

dotenv.config({ override: true });

export const PORT: number = process.env.PORT ? parseInt(process.env.PORT, 10) : 5000;
export const MONGO_URI: string = process.env.MONGO_URI || 'mongodb://localhost:27017/e_closet_backend';
export const JWT_SECRET: string = process.env.JWT_SECRET || 'e-closet-secret';