import express from 'express';
import { register, login, getPatients } from '../controllers/auth.controller';
import { protect, AuthRequest } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);

// Demo route to test auth & role
router.get('/me', protect, (req: AuthRequest, res) => {
  res.json({ message: 'Success', user: req.user });
});

router.get('/doctor-only', protect, authorize('doctor', 'admin'), (req: AuthRequest, res) => {
  res.json({ message: 'Hello Doctor/Admin', user: req.user });
});

router.get('/patients', protect, authorize('admin', 'receptionist'), getPatients);

export default router;
