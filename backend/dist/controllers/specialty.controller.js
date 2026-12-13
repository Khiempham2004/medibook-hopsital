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
exports.deleteSpecialty = exports.updateSpecialty = exports.getSpecialties = exports.createSpecialty = void 0;
const Specialty_1 = __importDefault(require("../models/Specialty"));
// @desc    Create a new specialty
// @route   POST /api/specialties
// @access  Private/Admin
const createSpecialty = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { name, description, imageUrl } = req.body;
        const specialtyExists = yield Specialty_1.default.findOne({ name });
        if (specialtyExists) {
            res.status(400);
            throw new Error('Specialty already exists');
        }
        const specialtyData = {
            name,
            description,
        };
        if (req.file) {
            specialtyData.imageUrl = req.file.path;
        }
        else if (imageUrl) {
            specialtyData.imageUrl = imageUrl;
        }
        const specialty = yield Specialty_1.default.create(specialtyData);
        res.status(201).json({
            message: 'Specialty created successfully',
            specialty,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createSpecialty = createSpecialty;
// @desc    Get all specialties
// @route   GET /api/specialties
// @access  Public
const getSpecialties = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const specialties = yield Specialty_1.default.find({});
        res.json(specialties);
    }
    catch (error) {
        next(error);
    }
});
exports.getSpecialties = getSpecialties;
// @desc    Update a specialty
// @route   PUT /api/specialties/:id
// @access  Private/Admin
const updateSpecialty = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { name, description } = req.body;
        const specialty = yield Specialty_1.default.findById(req.params.id);
        if (specialty) {
            specialty.name = name || specialty.name;
            specialty.description = description || specialty.description;
            // Nếu có upload ảnh mới, ghi đè ảnh cũ
            if (req.file) {
                specialty.imageUrl = req.file.path;
            }
            const updatedSpecialty = yield specialty.save();
            res.json(updatedSpecialty);
        }
        else {
            res.status(404);
            throw new Error('Specialty not found');
        }
    }
    catch (error) {
        next(error);
    }
});
exports.updateSpecialty = updateSpecialty;
// @desc    Delete a specialty
// @route   DELETE /api/specialties/:id
// @access  Private/Admin
const deleteSpecialty = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const specialty = yield Specialty_1.default.findById(req.params.id);
        if (specialty) {
            yield specialty.deleteOne();
            res.json({ message: 'Specialty removed successfully' });
        }
        else {
            res.status(404);
            throw new Error('Specialty not found');
        }
    }
    catch (error) {
        next(error);
    }
});
exports.deleteSpecialty = deleteSpecialty;
