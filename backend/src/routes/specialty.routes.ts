import express from "express";
import {
  createSpecialty,
  getSpecialties,
  updateSpecialty,
  deleteSpecialty,
} from "../controllers/specialty.controller";
import { protect } from "../middlewares/auth.middleware";
import { authorize } from "../middlewares/role.middleware";
import upload from "../middlewares/upload.middleware";

const router = express.Router();

router.get("/", getSpecialties);
router.post(
  "/",
  protect,
  authorize("admin"),
  upload.single("image"),
  createSpecialty,
);

router.patch(
  "/:id",
  protect,
  authorize("admin"),
  upload.single("image"),
  updateSpecialty,
);
router.delete("/:id", protect, authorize("admin"), deleteSpecialty);

export default router;
