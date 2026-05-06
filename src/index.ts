import dotenv from 'dotenv';
import app from './app';
import { connectDB } from './database/mongodb';
import { PORT } from './config/db_config';

dotenv.config();

async function startServer() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

startServer();