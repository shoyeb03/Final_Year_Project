const express = require("express");
const { addJob, getCompanyJobs, deleteJob } = require("../controllers/companyController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Routes should be here:
router.post("/add-job", authMiddleware, addJob);
router.get("/my-jobs", authMiddleware, getCompanyJobs);
router.delete("/delete-job/:id", authMiddleware, deleteJob);

module.exports = router;
