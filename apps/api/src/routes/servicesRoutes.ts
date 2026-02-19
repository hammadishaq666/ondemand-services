import { Router } from 'express';
import { param, query } from 'express-validator';
import * as servicesController from '../controllers/servicesController';

const router = Router();

router.get(
  '/',
  [
    query('categoryId').optional().isInt({ min: 1 }),
    query('search').optional().trim(),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 48 }),
  ],
  servicesController.listServices
);
router.get(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('Valid service ID required')],
  servicesController.getService
);
router.get(
  '/:id/availability',
  [param('id').isInt({ min: 1 }).withMessage('Valid service ID required')],
  servicesController.getServiceAvailability
);
router.get(
  '/:id/slots',
  [
    param('id').isInt({ min: 1 }).withMessage('Valid service ID required'),
    query('date').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Date must be YYYY-MM-DD'),
  ],
  servicesController.getServiceSlots
);

export default router;
