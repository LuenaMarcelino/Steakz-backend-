import { Router } from 'express';
import { listBranches, createBranch, updateBranch, deactivateBranch, permanentDeleteBranch } from '../controllers/branches.controller';
import { authenticate, authorise } from '../middleware/auth';

const router = Router();

router.get('/', listBranches); // public — needed for order placement and reservations
router.post('/', authenticate, authorise('ADMIN'), createBranch);
router.put('/:id', authenticate, authorise('ADMIN'), updateBranch);
router.delete('/:id', authenticate, authorise('ADMIN'), deactivateBranch);
router.delete('/:id/permanent', authenticate, authorise('ADMIN'), permanentDeleteBranch);

export default router;
