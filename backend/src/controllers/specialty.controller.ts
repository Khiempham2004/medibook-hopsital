import { Request, Response, NextFunction } from 'express';
import Specialty from '../models/Specialty';

// @desc    Create a new specialty
// @route   POST /api/specialties
// @access  Private/Admin
export const createSpecialty = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { name, description, imageUrl } = req.body;

    const specialtyExists = await Specialty.findOne({ name });
    if (specialtyExists) {
      res.status(400);
      throw new Error('Specialty already exists');
    }

    const specialtyData: {
      name: string;
      description: string;
      imageUrl?: string;
    } = {
      name,
      description,
    };

    if (req.file) {
      specialtyData.imageUrl = req.file.path;
    } else if (imageUrl) {
      specialtyData.imageUrl = imageUrl;
    }

    const specialty = await Specialty.create(specialtyData);

    res.status(201).json({
      message: 'Specialty created successfully',
      specialty,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all specialties
// @route   GET /api/specialties
// @access  Public
export const getSpecialties = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const specialties = await Specialty.find({});
    res.json(specialties);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a specialty
// @route   PUT /api/specialties/:id
// @access  Private/Admin
export const updateSpecialty = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { name, description } = req.body;
    const specialty = await Specialty.findById(req.params.id);

    if (specialty) {
      specialty.name = name || specialty.name;
      specialty.description = description || specialty.description;
      
      // Nếu có upload ảnh mới, ghi đè ảnh cũ
      if (req.file) {
        specialty.imageUrl = req.file.path;
      }

      const updatedSpecialty = await specialty.save();
      res.json(updatedSpecialty);
    } else {
      res.status(404);
      throw new Error('Specialty not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a specialty
// @route   DELETE /api/specialties/:id
// @access  Private/Admin
export const deleteSpecialty = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const specialty = await Specialty.findById(req.params.id);

    if (specialty) {
      await specialty.deleteOne();
      res.json({ message: 'Specialty removed successfully' });
    } else {
      res.status(404);
      throw new Error('Specialty not found');
    }
  } catch (error) {
    next(error);
  }
};
