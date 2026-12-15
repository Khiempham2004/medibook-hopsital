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
exports.getPatients = exports.login = exports.register = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const User_1 = __importDefault(require("../models/User"));
const generateToken_1 = __importDefault(require("../utils/generateToken"));
// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const register = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { name, email, password, phone } = req.body;
        const userExists = yield User_1.default.findOne({ email });
        if (userExists) {
            res.status(400);
            throw new Error("User already exists");
        }
        const salt = yield bcryptjs_1.default.genSalt(10);
        const hashedPassword = yield bcryptjs_1.default.hash(password, salt);
        const user = yield User_1.default.create({
            name,
            email,
            password: hashedPassword,
            phone,
            role: "patient",
        });
        if (user) {
            res.status(200).json({
                _id: user._id,
                token: (0, generateToken_1.default)(user._id),
                name: user.name,
                email: user.email,
                role: user.role,
                message: "User registered successfully",
            });
        }
        else {
            res.status(400).json({ message: "Invalid user data" });
            throw new Error("Invalid user data");
        }
    }
    catch (error) {
        next(error);
        res.status(500).json({ message: "Server error" });
        console.error(error);
    }
});
exports.register = register;
// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const login = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email, password } = req.body;
        const user = yield User_1.default.findOne({ email });
        if (user &&
            user.password &&
            (yield bcryptjs_1.default.compare(password, user.password))) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: (0, generateToken_1.default)(user._id),
                message: "Login successful",
            });
        }
        else {
            res.status(401);
            throw new Error("Invalid email or password");
        }
    }
    catch (error) {
        next(error);
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});
exports.login = login;
// @desc    Get all patients
// @route   GET /api/auth/patients
// @access  Private/Admin
const getPatients = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const patients = yield User_1.default.find({ role: "patient" })
            .select("name email phone role")
            .sort({ createdAt: -1 });
        res.json(patients);
    }
    catch (error) {
        next(error);
    }
});
exports.getPatients = getPatients;
