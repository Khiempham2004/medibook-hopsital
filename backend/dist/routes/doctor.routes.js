"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const doctor_controller_1 = require("../controllers/doctor.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const role_middleware_1 = require("../middlewares/role.middleware");
const router = express_1.default.Router();
router.get("/", doctor_controller_1.getDoctors);
router.post("/", auth_middleware_1.protect, (0, role_middleware_1.authorize)("admin"), doctor_controller_1.createDoctorProfile);
// Route cho bác sĩ cập nhật lịch làm việc
router.patch("/schedule", auth_middleware_1.protect, (0, role_middleware_1.authorize)("doctor"), doctor_controller_1.updateSchedule);
router.get("/:id", doctor_controller_1.getDoctorById);
router.patch("/:id/status", auth_middleware_1.protect, (0, role_middleware_1.authorize)("admin"), doctor_controller_1.updateDoctorProfile);
router.delete("/:id", auth_middleware_1.protect, (0, role_middleware_1.authorize)("admin"), doctor_controller_1.deletedDoctor);
exports.default = router;
