import { Router } from 'express';
import { BrandController } from '../controllers/brand.controller';

const router = Router();
const controller = new BrandController();

router.get('/', controller.listBrands);
router.post('/', controller.createBrand);

export default router;
