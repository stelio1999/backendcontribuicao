// backend/src/routes/supportRoutes.js
import express from 'express';
import {
  createSupportRequest,
  getPendingSupportRequests,
  getAttendedSupportRequests,
  getSupportRequestDetails,
  supportNeedy,
  getSupportStats,
  searchSupportRequests,
  getContributors
} from '../controllers/supportController.js';
import { authenticate, isAdmin } from '../middleware/auth.js';

const router = express.Router();

router.post('/create', authenticate, isAdmin, createSupportRequest);

router.get('/pending', authenticate, getPendingSupportRequests);
router.get('/attended', authenticate, getAttendedSupportRequests);

router.post('/support', authenticate, isAdmin, supportNeedy);
router.get('/stats', authenticate, isAdmin, getSupportStats);
router.get('/search', authenticate, isAdmin, searchSupportRequests);

router.get('/contributors', authenticate, getContributors);





// SEMPRE por último
router.get('/:id', authenticate, getSupportRequestDetails);
export default router;