import { Router } from 'express';
import { makeReservation, getMyReservations, getBranchReservations, getAllReservations, getReservationById, updateReservation } from '../controllers/reservations.controller';
import { authenticate, authorise } from '../middleware/auth';

const router = Router();

router.post('/', authenticate, authorise('CUSTOMER'), makeReservation);
router.get('/my', authenticate, authorise('CUSTOMER'), getMyReservations);
router.get('/branch', authenticate, authorise('BRANCH_MANAGER'), getBranchReservations);
router.get('/', authenticate, authorise('HQ_MANAGER', 'ADMIN'), getAllReservations);
router.get('/:id', authenticate, authorise('CUSTOMER', 'BRANCH_MANAGER', 'HQ_MANAGER', 'ADMIN'), getReservationById);
router.put('/:id', authenticate, authorise('BRANCH_MANAGER', 'HQ_MANAGER', 'ADMIN'), updateReservation);

export default router;
