import { Router } from 'express';
import { CategoryController } from '../controllers/category.controller';

const router = Router();
const controller = new CategoryController();

router.get('/', controller.listCategories);
router.post('/', controller.createCategory);

export default router;
