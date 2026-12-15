"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateAppointmentStatus = exports.getMyAppointments = exports.createAppointment = void 0;
const Appointment_1 = __importDefault(require("../models/Appointment"));
const DoctorProfile_1 = __importDefault(require("../models/DoctorProfile"));
const User_1 = __importDefault(require("../models/User"));
// @desc    Create an appointment
// @route   POST /api/appointments
// @access  Private/Patient or Admin
const createAppointment = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c;
    try {
        const { doctorId, appointmentDate, timeSlot, reason, patientId } = req.body;
        let appointmentPatientId = (_a = req.user) === null || _a === void 0 ? void 0 : _a._id;
        if (((_b = req.user) === null || _b === void 0 ? void 0 : _b.role) === 'admin' || ((_c = req.user) === null || _c === void 0 ? void 0 : _c.role) === 'receptionist') {
            if (!patientId) {
                res.status(400);
                throw new Error('Vui lòng chọn bệnh nhân cần đặt lịch.');
            }
            const patient = yield User_1.default.findOne({ _id: patientId, role: 'patient' });
            if (!patient) {
                res.status(404);
                throw new Error('Không tìm thấy bệnh nhân.');
            }
            appointmentPatientId = patient._id;
        }
        // Thiết lập mốc giờ 00:00:00 và 23:59:59 của ngày để tìm kiếm
        const dateQuery = new Date(appointmentDate);
        dateQuery.setHours(0, 0, 0, 0);
        const dateEnd = new Date(appointmentDate);
        dateEnd.setHours(23, 59, 59, 999);
        // Kiểm tra trùng lịch: Lịch cùng ngày, cùng khung giờ đã được confirmed
        const existingAppointment = yield Appointment_1.default.findOne({
            doctor: doctorId,
            timeSlot,
            appointmentDate: { $gte: dateQuery, $lte: dateEnd },
            status: 'confirmed'
        });
        if (existingAppointment) {
            res.status(400);
            throw new Error('Khung giờ này bác sĩ đã có lịch hẹn, vui lòng chọn giờ khác.');
        }
        const appointment = yield Appointment_1.default.create({
            patient: appointmentPatientId,
            doctor: doctorId,
            appointmentDate: dateQuery,
            timeSlot,
            reason,
        });
        res.status(201).json(appointment);
    }
    catch (error) {
        next(error);
    }
});
exports.createAppointment = createAppointment;
// @desc    Get my appointments (Patient or Doctor)
// @route   GET /api/appointments/me
// @access  Private
const getMyAppointments = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const role = (_a = req.user) === null || _a === void 0 ? void 0 : _a.role;
        const userId = (_b = req.user) === null || _b === void 0 ? void 0 : _b._id;
        let appointments;
        if (role === 'patient') {
            // Trả về lịch khám của Patient, populate thông tin Bác sĩ
            appointments = yield Appointment_1.default.find({ patient: userId })
                .populate({
                path: 'doctor',
                populate: { path: 'user specialty', select: 'name email phone imageUrl' }
            })
                .sort({ appointmentDate: -1 });
        }
        else if (role === 'doctor') {
            // Trả về lịch khám mà Bác sĩ này phụ trách
            const doctorProfile = yield DoctorProfile_1.default.findOne({ user: userId });
            if (!doctorProfile) {
                res.status(404);
                throw new Error('Không tìm thấy hồ sơ bác sĩ của bạn.');
            }
            appointments = yield Appointment_1.default.find({ doctor: doctorProfile._id })
                .populate('patient', 'name email phone')
                .sort({ appointmentDate: -1 });
        }
        else if (role === 'admin' || role === 'receptionist') {
            // Trả về toàn bộ lịch cho Admin và lễ tân
            appointments = yield Appointment_1.default.find({})
                .populate('patient', 'name email phone')
                .populate({
                path: 'doctor',
                populate: { path: 'user', select: 'name' }
            })
                .sort({ appointmentDate: -1 });
        }
        res.json(appointments);
    }
    catch (error) {
        next(error);
    }
});
exports.getMyAppointments = getMyAppointments;
// @desc    Update appointment status
// @route   PATCH /api/appointments/:id/status
// @access  Private/Doctor or Admin
const updateAppointmentStatus = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c;
    try {
        const { status, cancellationReason } = req.body;
        const appointmentId = req.params.id;
        const allowedStatuses = ['pending', 'confirmed', 'cancelled', 'completed', 'no_show'];
        if (!allowedStatuses.includes(status)) {
            res.status(400);
            throw new Error('Trạng thái lịch hẹn không hợp lệ.');
        }
        const appointment = yield Appointment_1.default.findById(appointmentId);
        if (!appointment) {
            res.status(404);
            throw new Error('Không tìm thấy lịch khám.');
        }
        const role = (_a = req.user) === null || _a === void 0 ? void 0 : _a.role;
        if (role === 'patient' && appointment.patient.toString() !== ((_b = req.user) === null || _b === void 0 ? void 0 : _b._id.toString())) {
            res.status(403);
            throw new Error('Bạn không có quyền cập nhật lịch khám này.');
        }
        if (role === 'doctor') {
            const doctorProfile = yield DoctorProfile_1.default.findOne({ user: (_c = req.user) === null || _c === void 0 ? void 0 : _c._id });
            if (!doctorProfile || appointment.doctor.toString() !== doctorProfile._id.toString()) {
                res.status(403);
                throw new Error('Bạn không có quyền cập nhật lịch khám này.');
            }
        }
        if (role === 'patient' && status !== 'cancelled') {
            res.status(403);
            throw new Error('Bệnh nhân chỉ được phép hủy lịch khám.');
        }
        if (role === 'receptionist' && !['confirmed', 'cancelled'].includes(status)) {
            res.status(403);
            throw new Error('Lễ tân chỉ được xác nhận hoặc hủy lịch khám.');
        }
        // Yêu cầu bắt buộc phải có lý do nếu đổi trạng thái thành cancelled
        if (status === 'cancelled' && (!cancellationReason || cancellationReason.trim() === '')) {
            res.status(400);
            throw new Error('Vui lòng cung cấp lý do huỷ lịch khám.');
        }
        appointment.status = status;
        if (status === 'cancelled') {
            appointment.cancellationReason = cancellationReason;
        }
        const updatedAppointment = yield appointment.save();
        res.json(updatedAppointment);
    }
    catch (error) {
        next(error);
    }
});
exports.updateAppointmentStatus = updateAppointmentStatus;
