"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const errorHandler_1 = require("./middlewares/errorHandler");
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const specialty_routes_1 = __importDefault(require("./routes/specialty.routes"));
const doctor_routes_1 = __importDefault(require("./routes/doctor.routes"));
const appointment_routes_1 = __importDefault(require("./routes/appointment.routes"));
const mongoose_1 = __importDefault(require("mongoose"));
// Load environment variables
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Middlewares
app.use((0, helmet_1.default)()); // Security headers
app.use((0, cors_1.default)()); // Enable CORS
app.use((0, morgan_1.default)("dev")); // HTTP request logger
app.use(express_1.default.json()); // Parse JSON bodies
app.use(express_1.default.urlencoded({ extended: true })); // Parse URL-encoded bodies
app.use(express_1.default.static("public")); // Serve static files from the "public" directory
app.use("/uploads", express_1.default.static("uploads")); // Serve uploaded files from the "uploads" directory
// Routes
app.get("/api", (req, res) => {
    res.json({ message: "Welcome to Doctor Appointment API" });
});
app.use("/api/auth", auth_routes_1.default);
app.use("/api/specialties", specialty_routes_1.default);
app.use("/api/doctors", doctor_routes_1.default);
app.use("/api/appointments", appointment_routes_1.default);
// Error Handling Middlewares
app.use(errorHandler_1.notFound);
app.use(errorHandler_1.errorHandler);
mongoose_1.default
    .connect(process.env.MONGO_URI || "")
    .then(() => app.listen(PORT, () => console.log(`Server running on port ${PORT}`)))
    .catch((error) => console.log(error));
