"use strict";
var __importDefault =
    (this && this.__importDefault) ||
    function (mod) {
        return mod && mod.__esModule ? mod : { default: mod };
    };
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const auth_controller_1 = require("../controllers/auth.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const role_middleware_1 = require("../middlewares/role.middleware");
const router = express_1.default.Router();
router.post("/register", auth_controller_1.register);
router.post("/login", auth_controller_1.login);
// Demo route to test auth & role
router.get("/me", auth_middleware_1.protect, (req, res) => {
    res.json({ message: "Success", user: req.user });
});
router.get(
    "/doctor-only",
    auth_middleware_1.protect,
    (0, role_middleware_1.authorize)("doctor", "admin"),
    (req, res) => {
        res.json({ message: "Hello Doctor/Admin", user: req.user });
    },
);
router.get(
    "/patients",
    auth_middleware_1.protect,
    (0, role_middleware_1.authorize)("admin"),
    auth_controller_1.getPatients,
);
exports.default = router;
