import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";
import ErrorHandler from "../middlewares/error.js";
import { SavedJob } from "../models/savedJobSchema.js";
import { Job } from "../models/jobSchema.js";

export const saveJob = catchAsyncErrors(async (req, res, next) => {
  if (req.user.role !== "Job Seeker") {
    return next(new ErrorHandler("Only job seekers can save jobs.", 403));
  }

  const { jobId } = req.body;

  if (!jobId) {
    return next(new ErrorHandler("Job ID is required.", 400));
  }

  const job = await Job.findById(jobId);

  if (!job) {
    return next(new ErrorHandler("Job not found.", 404));
  }

  const alreadySaved = await SavedJob.findOne({
    user: req.user._id,
    job: jobId,
  });

  if (alreadySaved) {
    return next(new ErrorHandler("Job already saved.", 400));
  }

  const savedJob = await SavedJob.create({
    user: req.user._id,
    job: jobId,
  });

  res.status(201).json({
    success: true,
    message: "Job saved successfully.",
    savedJob,
  });
});

export const getAllSavedJobs = catchAsyncErrors(async (req, res, next) => {
  if (req.user.role !== "Job Seeker") {
    return next(new ErrorHandler("Only job seekers can view saved jobs.", 403));
  }

  const savedJobs = await SavedJob.find({ user: req.user._id })
    .populate({
      path: "job",
      populate: {
        path: "postedBy",
        select: "name email company avatar",
      },
    })
    .sort("-createdAt");

  res.status(200).json({
    success: true,
    savedJobs,
  });
});

export const deleteSavedJob = catchAsyncErrors(async (req, res, next) => {
  if (req.user.role !== "Job Seeker") {
    return next(new ErrorHandler("Only job seekers can remove saved jobs.", 403));
  }

  const { jobId } = req.params;

  const savedJob = await SavedJob.findOneAndDelete({
    user: req.user._id,
    job: jobId,
  });

  if (!savedJob) {
    return next(new ErrorHandler("Saved job not found.", 404));
  }

  res.status(200).json({
    success: true,
    message: "Job removed from saved jobs.",
  });
});

export const checkSavedJob = catchAsyncErrors(async (req, res, next) => {
  if (req.user.role !== "Job Seeker") {
    return next(new ErrorHandler("Only job seekers can check saved jobs.", 403));
  }

  const { jobId } = req.params;

  const savedJob = await SavedJob.findOne({
    user: req.user._id,
    job: jobId,
  });

  res.status(200).json({
    success: true,
    isSaved: !!savedJob,
  });
});