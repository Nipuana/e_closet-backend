import { Router } from 'express';
import { ClosetController } from '../controllers/closet.controller';

const router = Router();
const controller = new ClosetController();

router.post('/save', controller.saveLayout);
router.get('/', controller.listLayouts);
router.get('/:id', controller.getLayout);
router.delete('/:id', controller.deleteLayout);

export default router;
