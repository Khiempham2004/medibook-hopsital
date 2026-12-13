import mongoose, { Schema, Document } from "mongoose";

export interface INotification extends Document {
  recipient: mongoose.Types.ObjectId;
  type:
    | "appointment"
    | "appointment_reminder"
    | "appointment_update"
    | "medical_record"
    | "system";
  title: string;
  message: string;
  appointment?: mongoose.Types.ObjectId;
  readAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    recipient: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: [
        "appointment",
        "appointment_reminder",
        "appointment_update",
        "medical_record",
        "system",
      ],
      required: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    appointment: {
      type: Schema.Types.ObjectId,
      ref: "Appointment",
    },
    readAt: Date,
  },
  { timestamps: true },
);

notificationSchema.index({ recipient: 1, readAt: 1, createdAt: -1 });

export default mongoose.model<INotification>("Notification", notificationSchema);
