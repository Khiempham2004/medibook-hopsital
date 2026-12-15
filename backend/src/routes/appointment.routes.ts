import express from 'express';
import {
  createAppointment,
  getMyAppointments,
  updateAppointmentStatus
} from '../controllers/appointment.controller';
import { protect } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';

const router = express.Router();

// Tự động lấy danh sách lịch dựa theo token đăng nhập
router.get('/me', protect, getMyAppointments);

// Patient tự đặt lịch, Admin và lễ tân đặt lịch thay bệnh nhân
router.post('/', protect, authorize('patient', 'admin', 'receptionist'), createAppointment);

// Bác sĩ / Admin / lễ tân cập nhật trạng thái lịch
router.patch('/:id/status', protect, authorize('patient', 'doctor', 'admin', 'receptionist'), updateAppointmentStatus);

export default router;
