"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deletedDoctor = exports.updateDoctorProfile = exports.createDoctorProfile = exports.updateSchedule = exports.getDoctorById = exports.getDoctors = void 0;
const DoctorProfile_1 = __importDefault(require("../models/DoctorProfile"));
const User_1 = __importDefault(require("../models/User"));
// @desc    Get all doctors (with filtering by specialty and searching by name)
// @route   GET /api/doctors
// @access  Public
const getDoctors = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { specialtyId, keyword } = req.query;
        let query = {};
        if (specialtyId) {
            query.specialty = specialtyId;
        }
        // Lấy trước danh sách User nếu có keyword để filter DoctorProfile
        if (keyword) {
            const users = yield User_1.default.find({
                name: { $regex: keyword, $options: "i" },
                role: "doctor",
            }).select("_id");
            const userIds = users.map((u) => u._id);
            query.user = { $in: userIds };
        }
        const doctors = yield DoctorProfile_1.default.find(query)
            .populate("user", "name email phone")
            .populate("specialty", "name imageUrl");
        res.json(doctors);
    }
    catch (error) {
        next(error);
    }
});
exports.getDoctors = getDoctors;
// @desc    Get doctor by ID
// @route   GET /api/doctors/:id
// @access  Public
const getDoctorById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const doctor = yield DoctorProfile_1.default.findById(req.params.id)
            .populate("user", "name email phone")
            .populate("specialty", "name imageUrl description");
        if (doctor) {
            res.json(doctor);
        }
        else {
            res.status(404);
            throw new Error("Doctor not found");
        }
    }
    catch (error) {
        next(error);
    }
});
exports.getDoctorById = getDoctorById;
// @desc    Update doctor working hours (Schedule)
// @route   PUT /api/doctors/schedule
// @access  Private/Doctor
const updateSchedule = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { workingHours } = req.body;
        // Tìm DoctorProfile dựa trên userId (req.user._id)
        const doctorProfile = yield DoctorProfile_1.default.findOne({ user: (_a = req.user) === null || _a === void 0 ? void 0 : _a._id });
        if (!doctorProfile) {
            res.status(404);
            throw new Error("Doctor profile not found for this user");
        }
        // Cập nhật working hours
        doctorProfile.workingHours = workingHours || doctorProfile.workingHours;
        yield doctorProfile.save();
        res.json({
            success: true,
            message: "Schedule updated successfully",
            data: doctorProfile,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateSchedule = updateSchedule;
// @desc    Create a doctor profile
// @route   POST /api/doctors
// @access  Private/Admin
const createDoctorProfile = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { fullName, email, phone, specialtyId, experience, status } = req.body;
        const userExists = yield User_1.default.findOne({ email });
        if (userExists) {
            return res.status(400).json({
                success: false,
                message: "Email đã tồn tại!",
            });
        }
        const newUser = yield User_1.default.create({
            name: fullName,
            email,
            phone,
            password: "0123456",
            role: "doctor",
        });
        if (!newUser) {
            return res.status(400).json({
                success: false,
                message: "User not found",
            });
        }
        // const profileDoctorExits = await DoctorProfile.findOne({
        //   user: newUser._id,
        // });
        // if (profileDoctorExits) {
        //   return res.status(400).json({
        //     success: false,
        //     message: "Doctor profile already exits",
        //   });
        // }
        const doctorProfile = yield DoctorProfile_1.default.create({
            user: newUser._id,
            specialty: specialtyId,
            consultationFee: 0,
            experienceYears: experience,
            workingHours: [],
            status: status === "Active" ? "Active" : "Inactive",
        });
        res.status(201).json(doctorProfile);
    }
    catch (error) {
        next(error);
    }
});
exports.createDoctorProfile = createDoctorProfile;
const updateDoctorProfile = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { status } = req.body;
        const doctor = yield DoctorProfile_1.default.findById(req.params.id);
        if (!doctor) {
            return res.status(400).json({
                success: false,
                message: "Doctor not found",
            });
        }
        doctor.status = status;
        yield doctor.save();
        res.status(200).json({
            success: true,
            message: "Doctor Update Successfully",
            data: doctor,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateDoctorProfile = updateDoctorProfile;
const deletedDoctor = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const deleted = yield DoctorProfile_1.default.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Doctor not found",
            });
        }
        deleted.status = "Inactive";
        yield deleted.deleteOne();
        res.status(200).json({
            success: true,
            message: "Doctor Deleted Sucessfully",
            data: deleted,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deletedDoctor = deletedDoctor;
