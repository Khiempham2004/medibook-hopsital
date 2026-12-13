import mongoose, { Schema, Document } from "mongoose";

export interface IHospital extends Document {
  name: string;
  slug: string;
  description?: string;
  phone: string;
  email?: string;
  website?: string;
  logoUrl?: string;
  address: {
    line: string;
    ward?: string;
    district?: string;
    city: string;
    country: string;
  };
  status: "active" | "inactive";
  createdAt: Date;
  updatedAt: Date;
}

const hospitalSchema = new Schema<IHospital>(
  {
    name: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, trim: true, maxlength: 3000 },
    phone: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, trim: true },
    website: { type: String, trim: true },
    logoUrl: { type: String, trim: true },
    address: {
      line: { type: String, required: true, trim: true },
      ward: { type: String, trim: true },
      district: { type: String, trim: true },
      city: { type: String, required: true, trim: true },
      country: { type: String, required: true, trim: true },
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      required: true,
    },
  },
  { timestamps: true },
);

hospitalSchema.index({ name: "text", "address.city": "text", "address.district": "text" });
hospitalSchema.index({ status: 1, "address.city": 1 });

export default mongoose.model<IHospital>("Hospital", hospitalSchema);
