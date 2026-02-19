import { Router } from 'express';
import { body } from 'express-validator';
import { authenticate } from '../middleware/authMiddleware';
import { requireUser } from '../middleware/requireRole';
import * as userController from '../controllers/userController';

const router = Router();

router.use(authenticate);
router.use(requireUser);

router.get('/me', userController.getMe);
router.put(
  '/me',
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('email').optional().isEmail().withMessage('Valid email required'),
    body('phone').optional().trim().isLength({ max: 20 }),
    body('profileImage').optional().trim(),
    body('password').optional().isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  userController.updateMe
);

export default router;
