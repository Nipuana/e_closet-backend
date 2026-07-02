import { Router } from 'express';
import multer from 'multer';
import { WardrobeController } from '../controllers/wardrobe.controller';
import path from 'path';

const router = Router();
const uploadDir = path.join(process.cwd(), 'uploads', 'images');
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

const controller = new WardrobeController();

router.post('/add', upload.single('image'), controller.addItem);
router.get('/recent', controller.recentItems);
router.get('/favorites', controller.favoriteItems);
router.patch('/:id/favorite', controller.toggleFavorite);
router.patch('/:id/wear', controller.markWorn);
router.get('/:id', controller.getItem);
router.delete('/:id', controller.deleteItem);
router.get('/', controller.listItems);

export default router;
