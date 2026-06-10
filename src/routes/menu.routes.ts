import { Router } from 'express';
import { getMenu, getMenuItem, getAllMenuItems, createMenuItem, updateMenuItem, deleteMenuItem } from '../controllers/menu.controller';
import { authenticate, authorise } from '../middleware/auth';

const router = Router();

router.get('/', getMenu);
router.get('/all', authenticate, authorise('ADMIN'), getAllMenuItems);
router.get('/:id', getMenuItem);
router.post('/', authenticate, authorise('ADMIN'), createMenuItem);
router.put('/:id', authenticate, authorise('ADMIN'), updateMenuItem);
router.delete('/:id', authenticate, authorise('ADMIN'), deleteMenuItem);

export default router;
