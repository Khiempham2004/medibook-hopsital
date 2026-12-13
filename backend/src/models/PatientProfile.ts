import mongoose, { Schema, Document } from "mongoose";

export type Gender = "female" | "male" | "other" | "prefer_not_to_say";

export interface IPatientProfile extends Document {
  user: mongoose.Types.ObjectId;
  dateOfBirth?: Date;
  gender?: Gender;
  bloodType?: "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";
  address?: {
    line?: string;
    ward?: string;
    district?: string;
    city?: string;
    country?: string;
  };
  emergencyContact?: {
    name?: string;
    relationship?: string;
    phone?: string;
  };
  allergies: string[];
  medicalHistory: string[];
  createdAt: Date;
  updatedAt: Date;
}

const patientProfileSchema = new Schema<IPatientProfile>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    dateOfBirth: Date,
    gender: {
      type: String,
      enum: ["female", "male", "other", "prefer_not_to_say"],
    },
    bloodType: {
      type: String,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
    },
    address: {
      line: { type: String, trim: true },
      ward: { type: String, trim: true },
      district: { type: String, trim: true },
      city: { type: String, trim: true },
      country: { type: String, trim: true },
    },
    emergencyContact: {
      name: { type: String, trim: true },
      relationship: { type: String, trim: true },
      phone: { type: String, trim: true },
    },
    allergies: {
      type: [String],
      default: [],
    },
    medicalHistory: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true },
);

patientProfileSchema.index({ "address.city": 1 });

export default mongoose.model<IPatientProfile>(
  "PatientProfile",
  patientProfileSchema,
);
