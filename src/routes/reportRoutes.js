// backend/src/routes/reportRoutes.js
import express from 'express';
import {
  generateDepositReport,
  generateContributionReport,
  generateSupportReport,
  generateFullReport
} from '../controllers/reportController.js';
import { authenticate, isAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/deposits', authenticate, isAdmin, generateDepositReport);
router.get('/contributions', authenticate, isAdmin, generateContributionReport);
router.get('/support', authenticate, isAdmin, generateSupportReport);
router.get('/full', authenticate, isAdmin, generateFullReport);

export default router;