import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";
import ErrorHandler from "../middlewares/error.js";
import { Job } from "../models/jobSchema.js";

export const getAllJobs = catchAsyncErrors(async (req, res, next) => {
  const { search, category, city, jobType, salaryMin, salaryMax, page = 1, limit = 10 } = req.query;

  const query = { expired: false };

  // Text search
  if (search) {
    query.$text = { $search: search };
  }

  // Filters
  if (category) query.category = category;
  if (city) query.city = new RegExp(city, "i");
  if (jobType) query.jobType = jobType;
  
  if (salaryMin || salaryMax) {
    query.salaryFrom = { $gte: Number(salaryMin) || 0 };
    query.salaryTo = { $lte: Number(salaryMax) || 9999999 };
  }

  const jobs = await Job.find(query)
    .populate("postedBy", "name email avatar")
    .sort({ jobPostedOn: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await Job.countDocuments(query);

  res.status(200).json({
    success: true,
    jobs,
    totalPages: Math.ceil(total / limit),
    currentPage: Number(page),
    totalJobs: total,
  });
});

export const postJob = catchAsyncErrors(async (req, res, next) => {
  const { role } = req.user;
  if (role === "Job Seeker") {
    return next(new ErrorHandler("Job Seeker not allowed to access this resource.", 400));
  }

  const {
    title, description, category, country, city, location,
    fixedSalary, salaryFrom, salaryTo, jobType, experienceLevel,
    skills, benefits, deadline
  } = req.body;

  if (!title || !description || !category || !country || !city || !location) {
    return next(new ErrorHandler("Please provide full job details.", 400));
  }

  if ((!salaryFrom || !salaryTo) && !fixedSalary) {
    return next(new ErrorHandler("Please either provide fixed salary or ranged salary.", 400));
  }

  if (salaryFrom && salaryTo && fixedSalary) {
    return next(new ErrorHandler("Cannot Enter Fixed and Ranged Salary together.", 400));
  }

  const postedBy = req.user._id;
  const job = await Job.create({
    title, description, category, country, city, location,
    fixedSalary, salaryFrom, salaryTo, jobType, experienceLevel,
    skills, benefits, deadline, postedBy,
  });

  res.status(201).json({
    success: true,
    message: "Job Posted Successfully!",
    job,
  });
});

export const getMyJobs = catchAsyncErrors(async (req, res, next) => {
  const { role } = req.user;
  if (role === "Job Seeker") {
    return next(new ErrorHandler("Job Seeker not allowed to access this resource.", 400));
  }

  const myJobs = await Job.find({ postedBy: req.user._id })
    .populate("applications", "name email status")
    .sort({ jobPostedOn: -1 });

  res.status(200).json({
    success: true,
    myJobs,
  });
});

export const updateJob = catchAsyncErrors(async (req, res, next) => {
  const { role } = req.user;
  if (role === "Job Seeker") {
    return next(new ErrorHandler("Job Seeker not allowed to access this resource.", 400));
  }

  const { id } = req.params;
  let job = await Job.findById(id);

  if (!job) {
    return next(new ErrorHandler("Job not found.", 404));
  }

  if (job.postedBy.toString() !== req.user._id.toString()) {
    return next(new ErrorHandler("You can only update your own jobs.", 403));
  }

  job = await Job.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
    useFindAndModify: false,
  });

  res.status(200).json({
    success: true,
    message: "Job Updated!",
    job,
  });
});

export const deleteJob = catchAsyncErrors(async (req, res, next) => {
  const { role } = req.user;
  if (role === "Job Seeker") {
    return next(new ErrorHandler("Job Seeker not allowed to access this resource.", 400));
  }

  const { id } = req.params;
  const job = await Job.findById(id);

  if (!job) {
    return next(new ErrorHandler("Job not found.", 404));
  }

  if (job.postedBy.toString() !== req.user._id.toString()) {
    return next(new ErrorHandler("You can only delete your own jobs.", 403));
  }

  await job.deleteOne();

  res.status(200).json({
    success: true,
    message: "Job Deleted!",
  });
});

export const getSingleJob = catchAsyncErrors(async (req, res, next) => {
  const { id } = req.params;

  const job = await Job.findById(id)
    .populate("postedBy", "name email avatar company")
    .populate("applications", "name email status");

  if (!job) {
    return next(new ErrorHandler("Job not found.", 404));
  }

  // Increment view count
  job.views += 1;
  await job.save();

  res.status(200).json({
    success: true,
    job,
  });
});
