"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const specialty_controller_1 = require("../controllers/specialty.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const role_middleware_1 = require("../middlewares/role.middleware");
const upload_middleware_1 = __importDefault(require("../middlewares/upload.middleware"));
const router = express_1.default.Router();
router.get("/", specialty_controller_1.getSpecialties);
router.post("/", auth_middleware_1.protect, (0, role_middleware_1.authorize)("admin"), upload_middleware_1.default.single("image"), specialty_controller_1.createSpecialty);
router.patch("/:id", auth_middleware_1.protect, (0, role_middleware_1.authorize)("admin"), upload_middleware_1.default.single("image"), specialty_controller_1.updateSpecialty);
router.delete("/:id", auth_middleware_1.protect, (0, role_middleware_1.authorize)("admin"), specialty_controller_1.deleteSpecialty);
exports.default = router;
