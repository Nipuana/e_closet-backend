import { Router } from 'express';
import { AnalyticsController } from '../controllers/analytics.controller';

const router = Router();
const controller = new AnalyticsController();

router.get('/overview', controller.overview);
router.get('/cost-per-wear', controller.costPerWear);
router.get('/style-stats', controller.styleStats);

export default router;
