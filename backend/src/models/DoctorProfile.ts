import mongoose, { Schema, Document } from "mongoose";

export interface IWorkingHour {
  dayOfWeek: string; // Ví dụ: 'Monday', 'Tuesday', ...
  startTime: string; // Ví dụ: '08:00'
  endTime: string; // Ví dụ: '17:00'
}

export interface IDoctorProfile extends Document {
  user: mongoose.Types.ObjectId;
  specialty: mongoose.Types.ObjectId;
  department?: mongoose.Types.ObjectId;
  hospital?: mongoose.Types.ObjectId;
  bio?: string;
  education?: string[];
  languages?: string[];
  consultationFee: number;
  experienceYears: number;
  workingHours: IWorkingHour[];
  status: "Active" | "Inactive" | "pending";
  createdAt: Date;
  updatedAt: Date;
}

const workingHourSchema = new Schema<IWorkingHour>(
  {
    dayOfWeek: {
      type: String,
      enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      required: true,
    },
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
    department: {
      type: Schema.Types.ObjectId,
      ref: "Department",
    },
    hospital: {
      type: Schema.Types.ObjectId,
      ref: "Hospital",
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 3000,
    },
    education: {
      type: [String],
      default: [],
    },
    languages: {
      type: [String],
      default: [],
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

doctorProfileSchema.index({ user: 1 }, { unique: true });
doctorProfileSchema.index({ specialty: 1, status: 1 });
doctorProfileSchema.index({ hospital: 1, department: 1, status: 1 });

export default mongoose.model<IDoctorProfile>(
  "DoctorProfile",
  doctorProfileSchema,
);
