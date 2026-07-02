import { Router } from 'express';
import { PlanController } from '../controllers/plan.controller';

const router = Router();
const controller = new PlanController();

router.post('/', controller.createPlan);
router.get('/', controller.listPlans);
router.get('/:id', controller.getPlan);
router.patch('/:id', controller.updatePlan);
router.delete('/:id', controller.deletePlan);

export default router;
