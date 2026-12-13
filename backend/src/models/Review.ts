import mongoose, { Schema, Document } from "mongoose";

export interface IReview extends Document {
  appointment: mongoose.Types.ObjectId;
  patient: mongoose.Types.ObjectId;
  doctor: mongoose.Types.ObjectId;
  hospital?: mongoose.Types.ObjectId;
  rating: number;
  comment?: string;
  status: "published" | "hidden";
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<IReview>(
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
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true, maxlength: 3000 },
    status: {
      type: String,
      enum: ["published", "hidden"],
      default: "published",
      required: true,
    },
  },
  { timestamps: true },
);

reviewSchema.index({ doctor: 1, status: 1, createdAt: -1 });
reviewSchema.index({ hospital: 1, status: 1, createdAt: -1 });

export default mongoose.model<IReview>("Review", reviewSchema);
