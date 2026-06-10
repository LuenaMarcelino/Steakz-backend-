import { Router } from 'express';
import { getReviews, createReview, updateReview, deleteReview } from '../controllers/reviews.controller';
import { authenticate, authorise } from '../middleware/auth';

const router = Router();

router.get('/', getReviews);
router.post('/', authenticate, authorise('CUSTOMER'), createReview);
router.put('/:id', authenticate, authorise('CUSTOMER'), updateReview);
router.delete('/:id', authenticate, deleteReview);

export default router;
