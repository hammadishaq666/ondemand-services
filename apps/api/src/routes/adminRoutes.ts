import { Router } from 'express';
import { param } from 'express-validator';
import { authenticate } from '../middleware/authMiddleware';
import { requireAdmin } from '../middleware/requireRole';
import * as adminController from '../controllers/adminController';

const router = Router();

router.use(authenticate);
router.use(requireAdmin);

router.get('/dashboard', adminController.getDashboard);
router.get('/users', adminController.listUsers);
router.get('/users/:id', [param('id').isInt({ min: 1 })], adminController.getUser);
router.get('/services', adminController.listServices);
router.patch('/services/:id', [param('id').isInt({ min: 1 })], adminController.updateService);
router.delete('/services/:id', [param('id').isInt({ min: 1 })], adminController.deleteService);
router.get('/bookings', adminController.listBookings);

export default router;
