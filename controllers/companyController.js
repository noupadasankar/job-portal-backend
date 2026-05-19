import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";
import ErrorHandler from "../middlewares/error.js";
import { Company } from "../models/companySchema.js";
import cloudinary from "cloudinary";

export const createCompany = catchAsyncErrors(async (req, res, next) => {
  const { name, description, website, industry, size, location } = req.body;

  if (!name || !description || !industry) {
    return next(new ErrorHandler("Please provide required fields", 400));
  }

  const company = await Company.create({
    name,
    description,
    website,
    industry,
    size,
    location,
    user: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: "Company created successfully",
    company,
  });
});

export const getCompanyProfile = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;

  const company = await Company.findById(id)
    .populate("user", "name email avatar");

  if (!company) {
    return next(new ErrorHandler("Company not found", 404));
  }

  res.status(200).json({
    success: true,
    company,
  });
});

export const updateCompany = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;

  const company = await Company.findOne({ _id: id, user: req.user._id });

  if (!company) {
    return next(new ErrorHandler("Company not found or unauthorized", 404));
  }

  Object.assign(company, req.body);
  await company.save();

  res.status(200).json({
    success: true,
    message: "Company updated successfully",
    company,
  });
});
