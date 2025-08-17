const Company = require("../models/Company");
const Job = require("../models/Job");

//  Post a new job
exports.addJob = async (req, res) => {
  try {
    const { title, salary, location, jobDescription, jobType, recommendedSkills } = req.body;

    if (!title || !salary || !location || !jobDescription || !jobType) {
      return res.status(400).json({ success: false, message: "Please provide all required fields." });
    }

    const company = await Company.findOne({ userId: req.user.id });

    if (!company) {
      return res.status(404).json({ success: false, message: "Company not found." });
    }

    const newJob = new Job({
      companyId: company._id,
      companyName: company.name,
      title,
      salary,
      location,
      jobDescription,
      jobType,
      recommendedSkills,
    });

    await newJob.save();

    res.status(201).json({ success: true, job: newJob });
  } catch (error) {
    console.error("Error adding job:", error);
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

//  Fetch posted jobs
exports.getCompanyJobs = async (req, res) => {
  try {
    const company = await Company.findOne({ userId: req.user.id });
    if (!company) {
      return res.status(404).json({ success: false, message: "Company not found" });
    }

    const jobs = await Job.find({ companyId: company._id }).sort({ createdAt: -1 });

    res.status(200).json({ success: true, jobs });
  } catch (error) {
    console.error("Error fetching company jobs:", error);
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

//  Delete a job
exports.deleteJob = async (req, res) => {
  try {
    const jobId = req.params.id;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found." });
    }

    await job.deleteOne();

    res.status(200).json({ success: true, message: "Job deleted successfully." });
  } catch (error) {
    console.error("Error deleting job:", error);
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};
