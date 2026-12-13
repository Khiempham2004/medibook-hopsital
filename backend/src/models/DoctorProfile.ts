import mongoose, { Schema, Document } from "mongoose";

export interface IWorkingHour {
  dayOfWeek: string; // Ví dụ: 'Monday', 'Tuesday', ...
  startTime: string; // Ví dụ: '08:00'
  endTime: string; // Ví dụ: '17:00'
}

export interface IDoctorProfile extends Document {
  user: mongoose.Types.ObjectId;
  specialty: mongoose.Types.ObjectId;
  consultationFee: number;
  experienceYears: number;
  workingHours: IWorkingHour[];
  status: "Active" | "Inactive";
  createdAt: Date;
  updatedAt: Date;
}

const workingHourSchema = new Schema<IWorkingHour>(
  {
    dayOfWeek: { type: String, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
  },
  { _id: false },
);

const doctorProfileSchema = new Schema<IDoctorProfile>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    specialty: {
      type: Schema.Types.ObjectId,
      ref: "Specialty",
      required: true,
    },
    consultationFee: {
      type: Number,
      required: true,
      min: 0,
    },
    experienceYears: {
      type: Number,
      required: true,
      min: 0,
    },
    workingHours: {
      type: [workingHourSchema],
      default: [],
    },
    status: {
      type: String,
      enum: ["Active", "Inactive" , "pending"],
      default: "Active",
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.model<IDoctorProfile>(
  "DoctorProfile",
  doctorProfileSchema,
);
