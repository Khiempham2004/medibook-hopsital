import express from "express";
import {
  getDoctors,
  getDoctorById,
  updateSchedule,
  createDoctorProfile,
  updateDoctorProfile,
  deletedDoctor,
} from "../controllers/doctor.controller";
import { protect } from "../middlewares/auth.middleware";
import { authorize } from "../middlewares/role.middleware";

const router = express.Router();

router.get("/", getDoctors);
router.post("/", protect, authorize("admin"), createDoctorProfile);

// Route cho bác sĩ cập nhật lịch làm việc
router.patch("/schedule", protect, authorize("doctor"), updateSchedule);

router.get("/:id", getDoctorById);

router.patch(
  "/:id/status",
  protect,
  authorize("admin"),
  updateDoctorProfile,
);
router.delete(
  "/:id",
  protect,
  authorize("admin"),
  deletedDoctor,
);

export default router;
