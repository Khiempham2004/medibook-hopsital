import mongoose, { Schema, Document } from "mongoose";

export interface IPrescriptionItem {
  medication: string;
  dosage: string;
  frequency: string;
  duration?: string;
  instructions?: string;
}

export interface IMedicalRecord extends Document {
  appointment: mongoose.Types.ObjectId;
  patient: mongoose.Types.ObjectId;
  doctor: mongoose.Types.ObjectId;
  hospital?: mongoose.Types.ObjectId;
  diagnosis: string;
  symptoms: string[];
  treatment?: string;
  prescriptions: IPrescriptionItem[];
  notes?: string;
  attachments: string[];
  status: "draft" | "finalized";
  createdAt: Date;
  updatedAt: Date;
}

const prescriptionItemSchema = new Schema<IPrescriptionItem>(
  {
    medication: { type: String, required: true, trim: true },
    dosage: { type: String, required: true, trim: true },
    frequency: { type: String, required: true, trim: true },
    duration: { type: String, trim: true },
    instructions: { type: String, trim: true },
  },
  { _id: false },
);

const medicalRecordSchema = new Schema<IMedicalRecord>(
  {
    appointment: {
      type: Schema.Types.ObjectId,
      ref: "Appointment",
      required: true,
      unique: true,
    },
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
    diagnosis: { type: String, required: true, trim: true, maxlength: 5000 },
    symptoms: { type: [String], default: [] },
    treatment: { type: String, trim: true, maxlength: 5000 },
    prescriptions: { type: [prescriptionItemSchema], default: [] },
    notes: { type: String, trim: true, maxlength: 10000 },
    attachments: { type: [String], default: [] },
    status: {
      type: String,
      enum: ["draft", "finalized"],
      default: "draft",
      required: true,
    },
  },
  { timestamps: true },
);

medicalRecordSchema.index({ patient: 1, createdAt: -1 });
medicalRecordSchema.index({ doctor: 1, createdAt: -1 });

export default mongoose.model<IMedicalRecord>(
  "MedicalRecord",
  medicalRecordSchema,
);
