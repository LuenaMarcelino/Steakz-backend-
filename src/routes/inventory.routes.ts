import { Router } from 'express';
import { getBranchInventory, getAllInventory, getLowStockItems, createInventoryItem, updateInventoryItem, deleteInventoryItem } from '../controllers/inventory.controller';
import { authenticate, authorise } from '../middleware/auth';

const router = Router();

router.get('/branch', authenticate, authorise('BRANCH_MANAGER'), getBranchInventory);
router.get('/low-stock', authenticate, authorise('BRANCH_MANAGER', 'HQ_MANAGER', 'ADMIN'), getLowStockItems);
router.get('/', authenticate, authorise('HQ_MANAGER', 'ADMIN'), getAllInventory);
router.post('/', authenticate, authorise('BRANCH_MANAGER', 'ADMIN'), createInventoryItem);
router.put('/:id', authenticate, authorise('BRANCH_MANAGER', 'ADMIN'), updateInventoryItem);
router.delete('/:id', authenticate, authorise('ADMIN'), deleteInventoryItem);

export default router;
