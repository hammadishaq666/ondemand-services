import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { authenticate } from '../middleware/authMiddleware';
import { requireProvider } from '../middleware/requireRole';
import { loadProviderProfile } from '../middleware/loadProviderProfile';
import { upload } from '../config/upload';
import * as providerController from '../controllers/providerController';

const router = Router();

router.use(authenticate);
router.use(requireProvider);
router.use(loadProviderProfile);

// Image upload (multipart)
router.post('/upload', upload.array('images', 10), providerController.uploadImages);

// Profile
router.get('/profile', providerController.getOrCreateProfile);
router.put(
  '/profile',
  [
    body('bio').optional().isString(),
    body('experienceYears').optional().isInt({ min: 0 }),
    body('profileImage').optional().isString().isURL(),
  ],
  providerController.updateProfile
);

// Sections
router.get('/sections', providerController.getMySections);
router.post(
  '/sections',
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').optional().trim(),
  ],
  providerController.createSection
);
router.put(
  '/sections/:id',
  [
    param('id').isInt({ min: 1 }),
    body('title').optional().trim().notEmpty(),
    body('description').optional().trim(),
  ],
  providerController.updateSection
);
router.delete('/sections/:id', [param('id').isInt({ min: 1 })], providerController.deleteSection);

// Services
router.get('/services', providerController.getMyServices);
router.post(
  '/services',
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('durationMinutes').isInt({ min: 1 }).withMessage('Duration must be at least 1 minute'),
    body('categoryId').isInt({ min: 1 }).withMessage('Valid category is required'),
    body('sectionId').optional(),
    body('imageUrls').optional().isArray(),
    body('imageUrls.*').optional().isString(),
  ],
  providerController.createService
);
router.put(
  '/services/:id',
  [
    param('id').isInt({ min: 1 }),
    body('title').optional().trim().notEmpty(),
    body('description').optional().trim().notEmpty(),
    body('price').optional().isFloat({ min: 0 }),
    body('durationMinutes').optional().isInt({ min: 1 }),
    body('categoryId').optional().isInt({ min: 1 }),
    body('sectionId').optional(),
    body('isActive').optional().isBoolean(),
    body('imageUrls').optional().isArray(),
    body('imageUrls.*').optional().isString(),
  ],
  providerController.updateService
);
router.delete('/services/:id', [param('id').isInt({ min: 1 })], providerController.deleteService);

// Availability
router.get('/availability', providerController.getAvailability);
router.put(
  '/availability',
  [
    body('slots').isArray().withMessage('Slots array is required'),
    body('slots.*.dayOfWeek').isInt({ min: 0, max: 6 }),
    body('slots.*.startTime').matches(/^\d{2}:\d{2}(:\d{2})?$/).withMessage('Invalid startTime (HH:mm or HH:mm:ss)'),
    body('slots.*.endTime').matches(/^\d{2}:\d{2}(:\d{2})?$/).withMessage('Invalid endTime'),
    body('slots.*.isAvailable').optional().isBoolean(),
  ],
  providerController.setAvailability
);

// Bookings
router.get(
  '/bookings',
  [query('status').optional().isIn(['Pending', 'Accepted', 'Rejected', 'Completed', 'Cancelled'])],
  providerController.getMyBookings
);
router.patch(
  '/bookings/:id/status',
  [
    param('id').isInt({ min: 1 }),
    body('status').isIn(['Accepted', 'Rejected', 'Completed', 'Cancelled']).withMessage('Invalid status'),
  ],
  providerController.updateBookingStatus
);

export default router;
