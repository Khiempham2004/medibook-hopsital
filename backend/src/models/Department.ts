import mongoose, { Schema, Document } from "mongoose";

export interface IDepartment extends Document {
  hospital: mongoose.Types.ObjectId;
  specialty?: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  phone?: string;
  status: "active" | "inactive";
  createdAt: Date;
  updatedAt: Date;
}

const departmentSchema = new Schema<IDepartment>(
  {
    hospital: {
      type: Schema.Types.ObjectId,
      ref: "Hospital",
      required: true,
    },
    specialty: {
      type: Schema.Types.ObjectId,
      ref: "Specialty",
    },
    name: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, trim: true, maxlength: 2000 },
    phone: { type: String, trim: true },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      required: true,
    },
  },
  { timestamps: true },
);

departmentSchema.index({ hospital: 1, name: 1 }, { unique: true });
departmentSchema.index({ hospital: 1, status: 1 });

export default mongoose.model<IDepartment>("Department", departmentSchema);
