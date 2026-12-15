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
const appointmentSchema = new mongoose_1.Schema({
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
    department: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "Department",
    },
    service: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "MedicalService",
    },
    schedule: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "DoctorSchedule",
    },
    appointmentDate: {
        type: Date,
        required: true,
    },
    timeSlot: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        enum: ["pending", "confirmed", "cancelled", "completed", "no_show"],
        default: "pending",
    },
    reason: {
        type: String,
        required: true,
    },
    cancellationReason: {
        type: String,
        trim: true,
        maxlength: 1000,
    },
    notes: {
        type: String,
        trim: true,
        maxlength: 3000,
    },
}, {
    timestamps: true,
});
appointmentSchema.index({ patient: 1, appointmentDate: -1 });
appointmentSchema.index({ doctor: 1, appointmentDate: 1, timeSlot: 1 });
appointmentSchema.index({ doctor: 1, status: 1, appointmentDate: 1 });
appointmentSchema.index({ hospital: 1, appointmentDate: 1, status: 1 });
exports.default = mongoose_1.default.model("Appointment", appointmentSchema);
