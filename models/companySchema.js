import mongoose from "mongoose";
import validator from "validator";

const companySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Company name is required"],
    trim: true,
  },
  description: {
    type: String,
    required: true,
    minLength: [50, "Description must be at least 50 characters"],
  },
  website: {
    type: String,
    validate: [validator.isURL, "Please provide a valid URL"],
  },
  industry: {
    type: String,
    required: true,
  },
  size: {
    type: String,
    enum: ["1-10", "11-50", "51-200", "201-500", "500+"],
  },
  location: {
    country: String,
    city: String,
    address: String,
  },
  logo: {
    public_id: String,
    url: String,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export const Company = mongoose.model("Company", companySchema);
