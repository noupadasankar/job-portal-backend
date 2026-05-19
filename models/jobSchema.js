import mongoose from "mongoose";

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Please provide a title."],
    minLength: [3, "Title must contain at least 3 Characters!"],
    maxLength: [100, "Title cannot exceed 100 Characters!"],
    trim: true,
  },
  description: {
    type: String,
    required: [true, "Please provide description."],
    minLength: [30, "Description must contain at least 30 Characters!"],
    maxLength: [2000, "Description cannot exceed 2000 Characters!"],
  },
  category: {
    type: String,
    required: [true, "Please provide a category."],
    enum: [
      "Technology",
      "Design",
      "Marketing",
      "Sales",
      "Finance",
      "Healthcare",
      "Education",
      "Engineering",
      "Other"
    ],
  },
  country: {
    type: String,
    required: [true, "Please provide a country name."],
  },
  city: {
    type: String,
    required: [true, "Please provide a city name."],
  },
  location: {
    type: String,
    required: [true, "Please provide location."],
    minLength: [20, "Location must contain at least 20 characters!"],
  },
  fixedSalary: {
    type: Number,
    min: [1000, "Salary must be at least 1000"],
    max: [9999999, "Salary cannot exceed 9999999"],
  },
  salaryFrom: {
    type: Number,
    min: [1000, "Salary must be at least 1000"],
    max: [9999999, "Salary cannot exceed 9999999"],
  },
  salaryTo: {
    type: Number,
    min: [1000, "Salary must be at least 1000"],
    max: [9999999, "Salary cannot exceed 9999999"],
  },
  jobType: {
    type: String,
    enum: ["Full-time", "Part-time", "Contract", "Internship", "Remote"],
    default: "Full-time",
  },
  experienceLevel: {
    type: String,
    enum: ["Entry", "Mid", "Senior", "Lead"],
    default: "Mid",
  },
  skills: [{
    type: String,
    trim: true,
  }],
  benefits: [{
    type: String,
    trim: true,
  }],
  expired: {
    type: Boolean,
    default: false,
  },
  jobPostedOn: {
    type: Date,
    default: Date.now,
  },
  deadline: {
    type: Date,
  },
  postedBy: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: true,
  },
  applications: [{
    type: mongoose.Schema.ObjectId,
    ref: "Application",
  }],
  views: {
    type: Number,
    default: 0,
  },
});

// Index for search
jobSchema.index({ title: "text", description: "text", skills: "text" });

export const Job = mongoose.model("Job", jobSchema);
