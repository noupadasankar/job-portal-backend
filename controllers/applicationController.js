import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";
import ErrorHandler from "../middlewares/error.js";
import { Application } from "../models/applicationSchema.js";
import { Job } from "../models/jobSchema.js";
import cloudinary from "../utils/cloudinary.js";
import { deleteTempFile } from "../utils/deleteTempFile.js";
import { Notification } from "../models/notificationSchema.js";


export const postApplication = catchAsyncErrors(async (req, res, next) => {
  const { role } = req.user;

  if (role === "Employer") {
    return next(
      new ErrorHandler("Employer not allowed to access this resource.", 400)
    );
  }

  if (!req.files || Object.keys(req.files).length === 0) {
    return next(new ErrorHandler("Resume File Required!", 400));
  }

  const { resume } = req.files;

  const allowedFormats = [
    "image/png",
    "image/jpeg",
    "image/webp",
    "application/pdf",
  ];

  if (!allowedFormats.includes(resume.mimetype)) {
    deleteTempFile(resume.tempFilePath);
    return next(
      new ErrorHandler(
        "Invalid file type. Please upload PNG, JPEG, WEBP or PDF.",
        400
      )
    );
  }

  try {
    const cloudinaryResponse = await cloudinary.uploader.upload(
      resume.tempFilePath,
      {
        folder: "career-connect/resumes",
        resource_type: "auto",
      }
    );

    // Delete temp file after upload
    deleteTempFile(resume.tempFilePath);

    if (!cloudinaryResponse || cloudinaryResponse.error) {
      console.error(
        "Cloudinary Error:",
        cloudinaryResponse.error || "Unknown Cloudinary error"
      );
      return next(new ErrorHandler("Failed to upload Resume to Cloudinary", 500));
    }

    const { name, email, coverLetter, phone, address, jobId } = req.body;

    if (!jobId) {
      return next(new ErrorHandler("Job not found!", 404));
    }

    const jobDetails = await Job.findById(jobId);

    if (!jobDetails) {
      return next(new ErrorHandler("Job not found!", 404));
    }

    // Check if already applied
    const alreadyApplied = await Application.findOne({
      jobId,
      "applicantID.user": req.user._id,
    });

    if (alreadyApplied) {
      return next(new ErrorHandler("You already applied for this job.", 400));
    }

    const employerID = {
      user: jobDetails.postedBy,
      role: "Employer",
    };

    const applicantID = {
      user: req.user._id,
      role: "Job Seeker",
    };

    if (
      !name ||
      !email ||
      !coverLetter ||
      !phone ||
      !address ||
      !applicantID ||
      !employerID
    ) {
      return next(new ErrorHandler("Please fill all fields.", 400));
    }

    const application = await Application.create({
      name,
      email,
      coverLetter,
      phone,
      address,
      jobId,
      applicantID,
      employerID,
      resume: {
        public_id: cloudinaryResponse.public_id,
        url: cloudinaryResponse.secure_url,
      },
    });

    res.status(200).json({
      success: true,
      message: "Application Submitted!",
      application,
    });
  } catch (error) {
    deleteTempFile(resume.tempFilePath);

    if (error.message && error.message.includes("api_key")) {
      console.error("Cloudinary API key error:", error.message);
      return next(
        new ErrorHandler("File upload service configuration error", 500)
      );
    }

    return next(error);
  }
});


export const employerGetAllApplications = catchAsyncErrors(async (req, res, next) => {
  const { role } = req.user;
  if (role === "Job Seeker") {
    return next(new ErrorHandler("Job Seeker not allowed to access this resource.", 400));
  }

  const { _id } = req.user;
  const applications = await Application.find({ "employerID.user": _id })
    .populate("applicantID.user", "name email avatar")
    .populate("jobID", "title")
    .sort({ appliedDate: -1 });

  res.status(200).json({
    success: true,
    applications,
  });
});

export const jobseekerGetAllApplications = catchAsyncErrors(async (req, res, next) => {
  const { role } = req.user;
  if (role === "Employer") {
    return next(new ErrorHandler("Employer not allowed to access this resource.", 400));
  }

  const { _id } = req.user;
  const applications = await Application.find({ "applicantID.user": _id })
    .populate("jobID", "title company")
    .sort({ appliedDate: -1 });

  res.status(200).json({
    success: true,
    applications,
  });
});

export const jobseekerDeleteApplication = catchAsyncErrors(async (req, res, next) => {
  const { role } = req.user;
  if (role === "Employer") {
    return next(new ErrorHandler("Employer not allowed to access this resource.", 400));
  }

  const { id } = req.params;
  const application = await Application.findById(id);

  if (!application) {
    return next(new ErrorHandler("Application not found!", 404));
  }

  if (application.applicantID.user.toString() !== req.user._id.toString()) {
    return next(new ErrorHandler("You can only delete your own applications.", 403));
  }

  await application.deleteOne();

  res.status(200).json({
    success: true,
    message: "Application Deleted!",
  });
});

export const updateApplicationStatus = catchAsyncErrors(async (req, res, next) => {
  const { role } = req.user;
  if (role === "Job Seeker") {
    return next(new ErrorHandler("Job Seeker not allowed to access this resource.", 400));
  }

  const { id } = req.params;
  const { status } = req.body;

  const application = await Application.findById(id);

  if (!application) {
    return next(new ErrorHandler("Application not found!", 404));
  }

  if (application.employerID.user.toString() !== req.user._id.toString()) {
    return next(new ErrorHandler("You can only update your own applications.", 403));
  }

  application.status = status;
  await application.save();

  // Create notification for job seeker
  await Notification.create({
    user: application.applicantID.user,
    type: "application",
    title: `Application ${status}`,
    message: `Your application for ${application.jobID.title} has been ${status}`,
    link: `/application/${id}`,
  });

  res.status(200).json({
    success: true,
    message: `Application ${status} successfully`,
    application,
  });
});
