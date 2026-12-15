"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importStar(require("mongoose"));
const prescriptionItemSchema = new mongoose_1.Schema({
    medication: { type: String, required: true, trim: true },
    dosage: { type: String, required: true, trim: true },
    frequency: { type: String, required: true, trim: true },
    duration: { type: String, trim: true },
    instructions: { type: String, trim: true },
}, { _id: false });
const medicalRecordSchema = new mongoose_1.Schema({
    appointment: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "Appointment",
        required: true,
        unique: true,
    },
    patient: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    doctor: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "DoctorProfile",
        required: true,
    },
    hospital: {
        type: mongoose_1.Schema.Types.ObjectId,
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
}, { timestamps: true });
medicalRecordSchema.index({ patient: 1, createdAt: -1 });
medicalRecordSchema.index({ doctor: 1, createdAt: -1 });
exports.default = mongoose_1.default.model("MedicalRecord", medicalRecordSchema);
