import mongoose, { Schema, Document } from "mongoose";

export type Weekday =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

export interface IDoctorSchedule extends Document {
  doctor: mongoose.Types.ObjectId;
  hospital: mongoose.Types.ObjectId;
  department?: mongoose.Types.ObjectId;
  weekday: Weekday;
  startTime: string;
  endTime: string;
  slotDurationMinutes: number;
  effectiveFrom: Date;
  effectiveUntil?: Date;
  status: "active" | "inactive";
  createdAt: Date;
  updatedAt: Date;
}

const doctorScheduleSchema = new Schema<IDoctorSchedule>(
  {
    doctor: {
      type: Schema.Types.ObjectId,
      ref: "DoctorProfile",
      required: true,
    },
    hospital: {
      type: Schema.Types.ObjectId,
      ref: "Hospital",
      required: true,
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: "Department",
    },
    weekday: {
      type: String,
      enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      required: true,
    },
    startTime: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
    },
    endTime: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
    },
    slotDurationMinutes: { type: Number, required: true, min: 5, max: 480 },
    effectiveFrom: { type: Date, required: true },
    effectiveUntil: Date,
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      required: true,
    },
  },
  { timestamps: true },
);

doctorScheduleSchema.index({ doctor: 1, hospital: 1, weekday: 1, status: 1 });
doctorScheduleSchema.index({ hospital: 1, effectiveFrom: 1, effectiveUntil: 1 });

export default mongoose.model<IDoctorSchedule>(
  "DoctorSchedule",
  doctorScheduleSchema,
);
