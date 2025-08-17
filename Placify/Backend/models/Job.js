const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema({
  companyId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Company", 
    required: true 
  },
  companyName: { 
    type: String, 
    required: true 
  },
  title: { 
    type: String, 
    required: true 
  },
  salary: { 
    type: Number, 
    required: true 
  },
  location: { 
    type: String, 
    required: true 
  },
  jobDescription: { 
    type: String, 
    required: true 
  },
  jobType: { 
    type: String, 
    enum: ["Full-time", "Internship"], 
    required: true 
  },
  recommendedSkills: [{ 
    type: String 
  }]
}, { timestamps: true });  //  ADD THIS LINE

module.exports = mongoose.model("Job", jobSchema);
