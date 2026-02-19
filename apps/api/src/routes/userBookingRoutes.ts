import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { authenticate } from '../middleware/authMiddleware';
import { requireUser } from '../middleware/requireRole';
import * as userBookingController from '../controllers/userBookingController';

const router = Router();

router.use(authenticate);
router.use(requireUser);

router.post(
  '/',
  [
    body('serviceId').isInt({ min: 1 }).withMessage('Valid service is required'),
    body('bookingDate')
      .trim()
      .notEmpty()
      .withMessage('Booking date is required')
      .matches(/^\d{4}-\d{2}-\d{2}$/)
      .withMessage('Date must be YYYY-MM-DD'),
    body('bookingTime')
      .trim()
      .notEmpty()
      .withMessage('Booking time is required')
      .matches(/^\d{2}:\d{2}(:\d{2})?$/)
      .withMessage('Time must be HH:mm or HH:mm:ss'),
    body('notes').optional().trim(),
  ],
  userBookingController.createBooking
);
router.get(
  '/',
  [query('status').optional().isIn(['Pending', 'Accepted', 'Rejected', 'Completed', 'Cancelled'])],
  userBookingController.listMyBookings
);
router.get(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('Valid booking ID required')],
  userBookingController.getBooking
);
router.put(
  '/:id/cancel',
  [param('id').isInt({ min: 1 }).withMessage('Valid booking ID required')],
  userBookingController.cancelBooking
);

export default router;
