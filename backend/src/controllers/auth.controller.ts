import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import User from "../models/User";
import generateToken from "../utils/generateToken";

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const register = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { name, email, password, phone } = req.body;

    const userExists = await User.findOne({ email });

    if (userExists) {
      res.status(400);
      throw new Error("User already exists");
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role: "patient",
    });

    if (user) {
      res.status(200).json({
        _id: user._id,
        token: generateToken(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        message: "User registered successfully",
      });
    } else {
      res.status(400).json({ message: "Invalid user data" });
      throw new Error("Invalid user data");
    }
  } catch (error) {
    next(error);
    res.status(500).json({ message: "Server error" });
    console.error(error);
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
export const login = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (
      user &&
      user.password &&
      (await bcrypt.compare(password, user.password))
    ) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
        message: "Login successful",
      });
    } else {
      res.status(401);
      throw new Error("Invalid email or password");
    }
  } catch (error) {
    next(error);
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// @desc    Get all patients
// @route   GET /api/auth/patients
// @access  Private/Admin
export const getPatients = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const patients = await User.find({ role: "patient" })
      .select("name email phone role")
      .sort({ createdAt: -1 });

    res.json(patients);
  } catch (error) {
    next(error);
  }
};
