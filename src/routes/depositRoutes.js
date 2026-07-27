// backend/src/routes/depositRoutes.js
import express from 'express';
import {
  createDeposit,
  analyzeDepositWithAI,
  getMyDeposits,
  getDepositsByStatus,
  confirmDeposit,
  cancelDeposit,
  getDepositStats,
  getDepositsByDateRange
} from '../controllers/depositController.js';
import { authenticate, isAdmin } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.post('/create', authenticate, upload.single('proof'), createDeposit);
router.post('/analyze', authenticate,upload.single('proof'), analyzeDepositWithAI);
router.get('/my', authenticate,upload.single('proof'), getMyDeposits);
router.get('/status/:status', authenticate, isAdmin, getDepositsByStatus);
router.put('/:id/confirm', authenticate, isAdmin, confirmDeposit);
router.put('/:id/cancel', authenticate, isAdmin, cancelDeposit);
router.get('/stats', authenticate, isAdmin, getDepositStats);
router.get('/date-range', authenticate, isAdmin, getDepositsByDateRange);

export default router;