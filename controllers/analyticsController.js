import { catchAsyncErrors } from "../middlewares/catchAsyncError.js";
import ErrorHandler from "../middlewares/error.js";
import { Job } from "../models/jobSchema.js";
import { Application } from "../models/applicationSchema.js";
import { User } from "../models/userSchema.js";

export const getJobSeekerAnalytics = catchAsyncErrors(async (req, res, next) => {
  const { _id } = req.user;

  const applications = await Application.find({ "applicantID.user": _id });
  const totalApplications = applications.length;
  const pendingApplications = applications.filter(a => a.status === "Pending").length;
  const shortlistedApplications = applications.filter(a => a.status === "Shortlisted").length;
  const rejectedApplications = applications.filter(a => a.status === "Rejected").length;

  const savedJobs = await Job.find({
    _id: { $in: applications.map(a => a.jobID) },
  }).countDocuments();

  res.status(200).json({
    success: true,
    analytics: {
      totalApplications,
      pendingApplications,
      shortlistedApplications,
      rejectedApplications,
      savedJobs,
      applicationRate: totalApplications > 0 ? ((shortlistedApplications / totalApplications) * 100).toFixed(2) : 0,
    },
  });
});

export const getEmployerAnalytics = catchAsyncErrors(async (req, res, next) => {
  const { _id } = req.user;

  const jobs = await Job.find({ postedBy: _id });
  const totalJobs = jobs.length;
  const activeJobs = jobs.filter(j => !j.expired).length;
  const expiredJobs = jobs.filter(j => j.expired).length;

  const allApplications = await Application.find({ "employerID.user": _id });
  const totalApplications = allApplications.length;
  const pendingApplications = allApplications.filter(a => a.status === "Pending").length;
  const shortlistedApplications = allApplications.filter(a => a.status === "Shortlisted").length;
  const acceptedApplications = allApplications.filter(a => a.status === "Accepted").length;

  res.status(200).json({
    success: true,
    analytics: {
      totalJobs,
      activeJobs,
      expiredJobs,
      totalApplications,
      pendingApplications,
      shortlistedApplications,
      acceptedApplications,
      responseRate: totalApplications > 0 ? ((shortlistedApplications / totalApplications) * 100).toFixed(2) : 0,
    },
  });
});

export const getPlatformStats = catchAsyncErrors(async (req, res, next) => {
  const totalUsers = await User.countDocuments();
  const jobSeekers = await User.countDocuments({ role: "Job Seeker" });
  const employers = await User.countDocuments({ role: "Employer" });
  const totalJobs = await Job.countDocuments({ expired: false });
  const totalApplications = await Application.countDocuments();

  res.status(200).json({
    success: true,
    stats: {
      totalUsers,
      jobSeekers,
      employers,
      totalJobs,
      totalApplications,
    },
  });
});
