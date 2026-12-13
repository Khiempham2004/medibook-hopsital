import mongoose, { Schema, Document } from "mongoose";

export interface IAppointment extends Document {
  patient: mongoose.Types.ObjectId;
  doctor: mongoose.Types.ObjectId;
  hospital?: mongoose.Types.ObjectId;
  department?: mongoose.Types.ObjectId;
  service?: mongoose.Types.ObjectId;
  schedule?: mongoose.Types.ObjectId;
  appointmentDate: Date;
  timeSlot: string; // Ví dụ: '09:00 - 09:30'
  status: "pending" | "confirmed" | "cancelled" | "completed" | "no_show";
  reason: string;
  cancellationReason?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const appointmentSchema = new Schema<IAppointment>(
  {
    patient: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    doctor: {
      type: Schema.Types.ObjectId,
      ref: "DoctorProfile",
      required: true,
    },
    hospital: {
      type: Schema.Types.ObjectId,
      ref: "Hospital",
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: "Department",
    },
    service: {
      type: Schema.Types.ObjectId,
      ref: "MedicalService",
    },
    schedule: {
      type: Schema.Types.ObjectId,
      ref: "DoctorSchedule",
    },
    appointmentDate: {
      type: Date,
      required: true,
    },
    timeSlot: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed", "no_show"],
      default: "pending",
    },
    reason: {
      type: String,
      required: true,
    },
    cancellationReason: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 3000,
    },
  },
  {
    timestamps: true,
  },
);

appointmentSchema.index({ patient: 1, appointmentDate: -1 });
appointmentSchema.index({ doctor: 1, appointmentDate: 1, timeSlot: 1 });
appointmentSchema.index({ doctor: 1, status: 1, appointmentDate: 1 });
appointmentSchema.index({ hospital: 1, appointmentDate: 1, status: 1 });

export default mongoose.model<IAppointment>("Appointment", appointmentSchema);
