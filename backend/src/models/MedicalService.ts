import mongoose, { Schema, Document } from "mongoose";

export interface IMedicalService extends Document {
  hospital: mongoose.Types.ObjectId;
  department?: mongoose.Types.ObjectId;
  specialty?: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  price: number;
  durationMinutes: number;
  status: "active" | "inactive";
  createdAt: Date;
  updatedAt: Date;
}

const medicalServiceSchema = new Schema<IMedicalService>(
  {
    hospital: {
      type: Schema.Types.ObjectId,
      ref: "Hospital",
      required: true,
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: "Department",
    },
    specialty: {
      type: Schema.Types.ObjectId,
      ref: "Specialty",
    },
    name: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, trim: true, maxlength: 3000 },
    price: { type: Number, required: true, min: 0 },
    durationMinutes: { type: Number, required: true, min: 5, max: 1440 },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      required: true,
    },
  },
  { timestamps: true },
);

medicalServiceSchema.index({ hospital: 1, name: 1 }, { unique: true });
medicalServiceSchema.index({ hospital: 1, status: 1 });
medicalServiceSchema.index({ name: "text", description: "text" });

export default mongoose.model<IMedicalService>(
  "MedicalService",
  medicalServiceSchema,
);
