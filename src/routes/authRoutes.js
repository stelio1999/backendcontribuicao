// backend/src/routes/authRoutes.js
import express from 'express';
import {
  register,
  login,
  googleAuth,
  refreshToken,
  logout
} from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/google', googleAuth);
router.post('/refresh-token', refreshToken);
router.post('/logout', authenticate, logout);

export default router;