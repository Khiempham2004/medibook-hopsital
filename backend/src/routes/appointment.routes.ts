import express from 'express';
import {
  createAppointment,
  getMyAppointments,
  updateAppointmentStatus
} from '../controllers/appointment.controller';
import { protect } from '../middlewares/auth.middleware';
import { authorize } from '../middlewares/role.middleware';

const router = express.Router();

// Tự động lấy danh sách lịch dựa theo token đăng nhập (Dùng chung cho cả Patient & Doctor)
router.get('/me', protect, getMyAppointments);

// Patient tự đặt lịch, Admin đặt lịch thay bệnh nhân
router.post('/', protect, authorize('patient', 'admin'), createAppointment);

// Bác sĩ / Admin cập nhật trạng thái lịch
router.patch('/:id/status', protect, authorize('doctor', 'admin'), updateAppointmentStatus);

export default router;
