import { Response, NextFunction } from 'express';
import Appointment from '../models/Appointment';
import DoctorProfile from '../models/DoctorProfile';
import User from '../models/User';
import { AuthRequest } from '../middlewares/auth.middleware';

// @desc    Create an appointment
// @route   POST /api/appointments
// @access  Private/Patient or Admin
export const createAppointment = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { doctorId, appointmentDate, timeSlot, reason, patientId } = req.body;
    let appointmentPatientId = req.user?._id;

    if (req.user?.role === 'admin') {
      if (!patientId) {
        res.status(400);
        throw new Error('Vui lòng chọn bệnh nhân cần đặt lịch.');
      }

      const patient = await User.findOne({ _id: patientId, role: 'patient' });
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
    const existingAppointment = await Appointment.findOne({
      doctor: doctorId,
      timeSlot,
      appointmentDate: { $gte: dateQuery, $lte: dateEnd },
      status: 'confirmed'
    });

    if (existingAppointment) {
      res.status(400);
      throw new Error('Khung giờ này bác sĩ đã có lịch hẹn, vui lòng chọn giờ khác.');
    }

    const appointment = await Appointment.create({
      patient: appointmentPatientId,
      doctor: doctorId,
      appointmentDate: dateQuery,
      timeSlot,
      reason,
    });

    res.status(201).json(appointment);
  } catch (error) {
    next(error);
  }
};

// @desc    Get my appointments (Patient or Doctor)
// @route   GET /api/appointments/me
// @access  Private
export const getMyAppointments = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const role = req.user?.role;
    const userId = req.user?._id;

    let appointments;

    if (role === 'patient') {
      // Trả về lịch khám của Patient, populate thông tin Bác sĩ
      appointments = await Appointment.find({ patient: userId })
        .populate({
          path: 'doctor',
          populate: { path: 'user specialty', select: 'name email phone imageUrl' }
        })
        .sort({ appointmentDate: -1 });
    } else if (role === 'doctor') {
      // Trả về lịch khám mà Bác sĩ này phụ trách
      const doctorProfile = await DoctorProfile.findOne({ user: userId });
      if (!doctorProfile) {
        res.status(404);
        throw new Error('Không tìm thấy hồ sơ bác sĩ của bạn.');
      }

      appointments = await Appointment.find({ doctor: doctorProfile._id })
        .populate('patient', 'name email phone')
        .sort({ appointmentDate: -1 });
    } else if (role === 'admin') {
      // Trả về toàn bộ lịch cho Admin
      appointments = await Appointment.find({})
        .populate('patient', 'name email phone')
        .populate({
          path: 'doctor',
          populate: { path: 'user', select: 'name' }
        })
        .sort({ appointmentDate: -1 });
    }

    res.json(appointments);
  } catch (error) {
    next(error);
  }
};

// @desc    Update appointment status
// @route   PATCH /api/appointments/:id/status
// @access  Private/Doctor or Admin
export const updateAppointmentStatus = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { status, cancellationReason } = req.body;
    const appointmentId = req.params.id;

    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      res.status(404);
      throw new Error('Không tìm thấy lịch khám.');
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

    const updatedAppointment = await appointment.save();

    res.json(updatedAppointment);
  } catch (error) {
    next(error);
  }
};
