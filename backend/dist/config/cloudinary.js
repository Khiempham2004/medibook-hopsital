"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectCloudinary = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const cloudinary_1 = require("cloudinary");
dotenv_1.default.config({ quiet: true });
const requiredCloudinaryEnv = {
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
};
const connectCloudinary = () => {
    const missingValues = Object.entries(requiredCloudinaryEnv)
        .filter(([, value]) => !value || value.startsWith('your_'))
        .map(([key]) => key);
    if (missingValues.length > 0) {
        console.warn(`Cloudinary is not fully configured. Missing: ${missingValues.join(', ')}`);
        return false;
    }
    cloudinary_1.v2.config({
        cloud_name: requiredCloudinaryEnv.cloud_name,
        api_key: requiredCloudinaryEnv.api_key,
        api_secret: requiredCloudinaryEnv.api_secret,
    });
    console.log('Cloudinary Configured');
    return true;
};
exports.connectCloudinary = connectCloudinary;
(0, exports.connectCloudinary)();
exports.default = cloudinary_1.v2;
