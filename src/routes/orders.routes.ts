import { Router } from 'express';
import { placeOrder, getMyOrders, getBranchOrders, getAllOrders, getOrderById, updateOrderStatus } from '../controllers/orders.controller';
import { authenticate, authorise, optionalAuthenticate } from '../middleware/auth';

const router = Router();

router.post('/', optionalAuthenticate, placeOrder); // guests allowed; token parsed if present to attach customerId
router.get('/my', authenticate, authorise('CUSTOMER'), getMyOrders);
router.get('/branch', authenticate, authorise('CHEF', 'CASHIER_WAITER', 'BRANCH_MANAGER'), getBranchOrders);
router.get('/', authenticate, authorise('HQ_MANAGER', 'ADMIN'), getAllOrders);
router.get('/:id', authenticate, authorise('CUSTOMER', 'CHEF', 'CASHIER_WAITER', 'BRANCH_MANAGER', 'HQ_MANAGER', 'ADMIN'), getOrderById);
router.put('/:id/status', authenticate, authorise('CHEF', 'CASHIER_WAITER'), updateOrderStatus);

export default router;
