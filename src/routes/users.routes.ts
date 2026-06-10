import { Router } from 'express';
import { listUsers, createUser, updateUser, deleteUser } from '../controllers/users.controller';
import { authenticate, authorise } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, authorise('ADMIN'), listUsers);
router.post('/', authenticate, authorise('ADMIN'), createUser);
router.put('/:id', authenticate, authorise('ADMIN'), updateUser);
router.delete('/:id', authenticate, authorise('ADMIN'), deleteUser);

export default router;
