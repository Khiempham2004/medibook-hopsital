import { Request, Response, NextFunction } from "express";
import DoctorProfile from "../models/DoctorProfile";
import User from "../models/User";
import { AuthRequest } from "../middlewares/auth.middleware";
import { success } from "zod";

// @desc    Get all doctors (with filtering by specialty and searching by name)
// @route   GET /api/doctors
// @access  Public
export const getDoctors = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { specialtyId, keyword } = req.query;

    let query: any = {};

    if (specialtyId) {
      query.specialty = specialtyId;
    }

    // Lấy trước danh sách User nếu có keyword để filter DoctorProfile
    if (keyword) {
      const users = await User.find({
        name: { $regex: keyword as string, $options: "i" },
        role: "doctor",
      }).select("_id");
      const userIds = users.map((u) => u._id);
      query.user = { $in: userIds };
    }

    const doctors = await DoctorProfile.find(query)
      .populate("user", "name email phone")
      .populate("specialty", "name imageUrl");

    res.json(doctors);
  } catch (error) {
    next(error);
  }
};

// @desc    Get doctor by ID
// @route   GET /api/doctors/:id
// @access  Public
export const getDoctorById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const doctor = await DoctorProfile.findById(req.params.id)
      .populate("user", "name email phone")
      .populate("specialty", "name imageUrl description");

    if (doctor) {
      res.json(doctor);
    } else {
      res.status(404);
      throw new Error("Doctor not found");
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Update doctor working hours (Schedule)
// @route   PUT /api/doctors/schedule
// @access  Private/Doctor
export const updateSchedule = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workingHours } = req.body;

    // Tìm DoctorProfile dựa trên userId (req.user._id)
    const doctorProfile = await DoctorProfile.findOne({ user: req.user?._id });

    if (!doctorProfile) {
      res.status(404);
      throw new Error("Doctor profile not found for this user");
    }

    // Cập nhật working hours
    doctorProfile.workingHours = workingHours || doctorProfile.workingHours;

    await doctorProfile.save();

    res.json({
      success: true,
      message: "Schedule updated successfully",
      data: doctorProfile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a doctor profile
// @route   POST /api/doctors
// @access  Private/Admin
export const createDoctorProfile = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { fullName, email, phone, specialtyId, experience, status } =
      req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: "Email đã tồn tại!",
      });
    }

    const newUser = await User.create({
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

    const doctorProfile = await DoctorProfile.create({
      user: newUser._id,
      specialty: specialtyId,
      consultationFee: 0,
      experienceYears: experience,
      workingHours: [],
      status: status === "Active" ? "Active" : "Inactive",
    });

    res.status(201).json(doctorProfile);
  } catch (error) {
    next(error);
  }
};

export const updateDoctorProfile = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { status } = req.body;
    const doctor = await DoctorProfile.findById(req.params.id);
    if (!doctor) {
      return res.status(400).json({
        success: false,
        message: "Doctor not found",
      });
    }
    doctor.status = status;
    await doctor.save();

    res.status(200).json({
      success: true,
      message: "Doctor Update Successfully",
      data: doctor,
    });
  } catch (error) {
    next(error);
  }
};

export const deletedDoctor = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const deleted = await DoctorProfile.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }
    deleted.status = "Inactive";
    await deleted.deleteOne();
    res.status(200).json({
      success: true,
      message: "Doctor Deleted Sucessfully",
      data: deleted,
    });
  } catch (error) {
    next(error);
  }
};
