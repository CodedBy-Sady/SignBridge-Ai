import express from 'express';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import {
  getMyProfile,
  updateMyProfile,
  checkUsernameAvailability,
  updatePassword,
  presenceHeartbeat,
  presenceOffline,
  getPublicProfile,
  deleteMyAccount
} from '../controllers/profileController.js';

const router = express.Router();

router.get('/me', authMiddleware, getMyProfile);
router.put('/me', authMiddleware, updateMyProfile);
router.delete('/me', authMiddleware, deleteMyAccount);
router.get('/check-username', authMiddleware, checkUsernameAvailability);
router.put('/password', authMiddleware, updatePassword);
router.post('/presence/heartbeat', authMiddleware, presenceHeartbeat);
router.post('/presence/offline', authMiddleware, presenceOffline);
router.get('/public/:identifier', getPublicProfile);

export default router;
