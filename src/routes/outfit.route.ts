import { Router } from 'express';
import { OutfitController } from '../controllers/outfit.controller';

const router = Router();
const controller = new OutfitController();

router.post('/plan', controller.planOutfit);
router.post('/wear/:id', controller.wearOutfit);
router.get('/', controller.listOutfits);
router.get('/:id', controller.getOutfit);
router.patch('/:id', controller.updateOutfit);
router.delete('/:id', controller.deleteOutfit);

export default router;
