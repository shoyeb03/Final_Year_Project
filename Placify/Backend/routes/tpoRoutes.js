//  tpoRoutes.js
const express = require("express");
const {
  addCompanyAndSchedule,
  updateCompany,
  notifyStudents,
  blockUnblockStudent,
  deleteStudent,
  deleteCompany,
  filterStudents,
  getAllStudents,
  getAllCompanies,
  addPlacedStudent,
  postJobForCompany  //  ADD THIS
} = require("../controllers/tpoController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/add-company-schedule", authMiddleware, addCompanyAndSchedule);
router.put("/update-company", authMiddleware, updateCompany);
router.post("/notify-students", authMiddleware, notifyStudents);
router.put("/block-unblock-student", authMiddleware, blockUnblockStudent);
router.delete("/delete-student", authMiddleware, deleteStudent);
router.delete("/delete-company", authMiddleware, deleteCompany);
router.post("/filter-students", authMiddleware, filterStudents);
router.get("/get-students", authMiddleware, getAllStudents);
router.get("/get-companies", authMiddleware, getAllCompanies);
router.post("/add-placed-student", authMiddleware, addPlacedStudent);

//  NEW ROUTE FOR TPO JOB POSTING
router.post("/post-job", authMiddleware, postJobForCompany);

module.exports = router;


//  ADD THIS TO THE BOTTOM OF tpoController.js
const Job = require("../models/Job");

exports.postJobForCompany = async (req, res) => {
  try {
    const {
      companyId,
      title,
      salary,
      location,
      jobDescription,
      jobType,
      recommendedSkills,
    } = req.body;

    if (!companyId || !title || !salary || !location || !jobDescription || !jobType || !recommendedSkills) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    const company = await Company.findById(companyId);
    if (!company) {
      return res.status(404).json({ success: false, message: "Company not found" });
    }

    const job = new Job({
      companyName: company.name,
      title,
      salary,
      location,
      jobDescription,
      jobType,
      recommendedSkills,
    });

    await job.save();

    res.status(200).json({ success: true, message: "Job posted successfully by TPO", job });
  } catch (error) {
    console.error(" Error posting job:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
