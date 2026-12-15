"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const appointment_controller_1 = require("../controllers/appointment.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const role_middleware_1 = require("../middlewares/role.middleware");
const router = express_1.default.Router();
// Tự động lấy danh sách lịch dựa theo token đăng nhập
router.get('/me', auth_middleware_1.protect, appointment_controller_1.getMyAppointments);
// Patient tự đặt lịch, Admin và lễ tân đặt lịch thay bệnh nhân
router.post('/', auth_middleware_1.protect, (0, role_middleware_1.authorize)('patient', 'admin', 'receptionist'), appointment_controller_1.createAppointment);
// Bác sĩ / Admin / lễ tân cập nhật trạng thái lịch
router.patch('/:id/status', auth_middleware_1.protect, (0, role_middleware_1.authorize)('patient', 'doctor', 'admin', 'receptionist'), appointment_controller_1.updateAppointmentStatus);
exports.default = router;
