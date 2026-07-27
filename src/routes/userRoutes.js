// backend/src/routes/userRoutes.js
import express from 'express';
import {
  getProfile,
  updateProfile,
  getUserDashboard,
  getAllUsers,
  getUserWithBalances
} from '../controllers/userController.js';
import { authenticate, isAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, updateProfile);
router.get('/dashboard', authenticate, getUserDashboard);
router.get('/all', authenticate, isAdmin, getAllUsers);
router.get('/balances', authenticate, isAdmin, getUserWithBalances);

export default router;