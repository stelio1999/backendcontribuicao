// backend/src/routes/contributionRoutes.js
import express from 'express';
import {
  getMyContributions,
  getContributionsByStatus,
  getPendingContributions,
  confirmContribution,
  cancelContribution,
  getContributionStats,
  getMyProfile
} from '../controllers/contributionController.js';
import { authenticate, isAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/my', authenticate, getMyContributions);
router.get('/status/:status', authenticate, isAdmin, getContributionsByStatus);
router.get('/pending', authenticate, isAdmin, getPendingContributions);
router.put('/:id/confirm', authenticate, isAdmin, confirmContribution);
router.put('/:id/cancel', authenticate, isAdmin, cancelContribution);
router.get(
  '/stats',
  authenticate,
  isAdmin,
  getContributionStats
);

router.get('/contributors/me', authenticate, getMyProfile);
export default router;