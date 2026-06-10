import { Router } from 'express';
import { branchReport, allBranchesReport } from '../controllers/reports.controller';
import { authenticate, authorise } from '../middleware/auth';

const router = Router();

router.get('/branch', authenticate, authorise('BRANCH_MANAGER'), branchReport);
router.get('/', authenticate, authorise('HQ_MANAGER', 'ADMIN'), allBranchesReport);

export default router;
