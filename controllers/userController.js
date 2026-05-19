import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";
import ErrorHandler from "../middlewares/error.js";
import { User } from "../models/userSchema.js";
import { sendToken } from "../utils/jwtToken.js";
import cloudinary from "../utils/cloudinary.js";
import { deleteTempFile } from "../utils/deleteTempFile.js";

// Register User
export const register = catchAsyncErrors(async (req, res, next) => {
  const { name, email, phone, password, role } = req.body;

  if (!name || !email || !phone || !password || !role) {
    return next(new ErrorHandler("Please fill full form!", 400));
  }

  const isEmail = await User.findOne({ email });

  if (isEmail) {
    return next(new ErrorHandler("Email already registered!", 400));
  }

  const user = await User.create({
    name,
    email,
    phone,
    password,
    role,
  });

  sendToken(user, 201, res, "User Registered Successfully!");
});

// Login User
export const login = catchAsyncErrors(async (req, res, next) => {
  const { email, password, role } = req.body;

  if (!email || !password || !role) {
    return next(
      new ErrorHandler("Please provide email, password and role!", 400)
    );
  }

  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    return next(new ErrorHandler("Invalid Email Or Password.", 400));
  }

  const isPasswordMatched = await user.comparePassword(password);

  if (!isPasswordMatched) {
    return next(new ErrorHandler("Invalid Email Or Password!", 400));
  }

  if (user.role !== role) {
    return next(
      new ErrorHandler(
        `User with provided email and ${role} not found!`,
        404
      )
    );
  }

  user.lastLogin = Date.now();
  await user.save();

  sendToken(user, 200, res, "User Logged In Successfully!");
});

// Logout User
export const logout = catchAsyncErrors(async (req, res, next) => {
  res
    .cookie("token", "", {
      httpOnly: true,
      expires: new Date(0),
      path: "/",
    })
    .json({
      success: true,
      message: "Logged Out Successfully!",
    });
});

// Get Current User
export const getUser = catchAsyncErrors(async (req, res, next) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    return next(new ErrorHandler("User not found", 404));
  }

  res.status(200).json({
    success: true,
    user: user.getSanitizedData
      ? user.getSanitizedData()
      : user,
  });
});

// Update Profile
export const updateProfile = catchAsyncErrors(async (req, res, next) => {
  const {
    name,
    phone,
    headline,
    bio,
    location,
    skills,
    experienceLevel,
    portfolio,
    linkedin,
    github,
  } = req.body;

  const user = await User.findById(req.user._id);

  if (!user) {
    return next(new ErrorHandler("User not found", 404));
  }

  // Basic fields
  if (name) user.name = name;
  if (phone) user.phone = phone;

  // Initialize profile object if not exists
  if (!user.profile) {
    user.profile = {};
  }

  // Profile fields
  if (headline) user.profile.headline = headline;
  if (bio) user.profile.bio = bio;
  if (location) user.profile.location = location;
  if (experienceLevel)
    user.profile.experienceLevel = experienceLevel;
  if (portfolio) user.profile.portfolio = portfolio;
  if (linkedin) user.profile.linkedin = linkedin;
  if (github) user.profile.github = github;

  // Skills handling
  if (skills) {
    user.profile.skills = Array.isArray(skills)
      ? skills
      : skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
  }

  await user.save();

  res.status(200).json({
    success: true,
    message: "Profile updated successfully.",
    user,
  });
});

// Upload Avatar
export const uploadAvatar = catchAsyncErrors(async (req, res, next) => {
  if (!req.files || !req.files.avatar) {
    return next(new ErrorHandler("Avatar image is required.", 400));
  }

  const { avatar } = req.files;

  const allowedFormats = [
    "image/png",
    "image/jpeg",
    "image/webp",
  ];

  if (!allowedFormats.includes(avatar.mimetype)) {
    deleteTempFile(avatar.tempFilePath);

    return next(
      new ErrorHandler(
        "Only PNG, JPEG or WEBP images are allowed.",
        400
      )
    );
  }

  const user = await User.findById(req.user._id);

  if (!user) {
    deleteTempFile(avatar.tempFilePath);

    return next(new ErrorHandler("User not found.", 404));
  }

  // Delete old avatar
  if (user.avatar?.public_id) {
    await cloudinary.uploader.destroy(user.avatar.public_id);
  }

  // Upload new avatar
  const result = await cloudinary.uploader.upload(
    avatar.tempFilePath,
    {
      folder: "career-connect/avatars",
    }
  );

  // Remove temp file
  deleteTempFile(avatar.tempFilePath);

  user.avatar = {
    public_id: result.public_id,
    url: result.secure_url,
  };

  await user.save();

  res.status(200).json({
    success: true,
    message: "Avatar uploaded successfully.",
    user,
  });
});

// Update Password
export const updatePassword = catchAsyncErrors(async (req, res, next) => {
  const { oldPassword, newPassword, confirmPassword } = req.body;

  if (!oldPassword || !newPassword || !confirmPassword) {
    return next(
      new ErrorHandler("Please fill all password fields.", 400)
    );
  }

  if (newPassword !== confirmPassword) {
    return next(new ErrorHandler("Passwords do not match.", 400));
  }

  const user = await User.findById(req.user._id).select("+password");

  if (!user) {
    return next(new ErrorHandler("User not found.", 404));
  }

  const isMatched = await user.comparePassword(oldPassword);

  if (!isMatched) {
    return next(
      new ErrorHandler("Old password is incorrect.", 400)
    );
  }

  user.password = newPassword;

  await user.save();

  res.status(200).json({
    success: true,
    message: "Password updated successfully.",
  });
});