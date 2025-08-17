const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Student = require("../models/Student");
const Company = require("../models/Company");
const TPO = require("../models/TPO");

//  Helper Function to Generate JWT Token
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
};

//  Register User (Student, TPO, Company)
exports.register = async (req, res) => {
  try {
    const { name, email, password, role, mobile, address, tenthMarks, twelfthMarks } = req.body;
    const profilePic = req.file ? `/uploads/${req.file.filename}` : null; // Save profilePic if uploaded

    //  Check if Email already Registered
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "Email already exists" });
    }

    //  Only One TPO Allowed
    if (role === "tpo") {
      const existingTPO = await TPO.findOne();
      if (existingTPO) {
        return res.status(400).json({ success: false, message: "Only one TPO can register." });
      }
    }

    //  Hash Password
    const hashedPassword = await bcrypt.hash(password, 10);

    //  Save User
    const user = new User({
      name,
      email,
      password: hashedPassword,
      role,
    });
    await user.save();

    //  Create Related Model Entry
    if (role === "student") {
      await new Student({
        userId: user._id,
        name,
        email,
        mobile,
        address,
        tenthMarks,
        twelfthMarks,
        profilePic,
      }).save();
    } 
    else if (role === "company") {
      await new Company({
        userId: user._id,
        name,
        email,
        schedule: {
          date: new Date(), // default today
          event: "Initial Schedule",
        },
        jobs: [],
        students: [],
      }).save();
    } 
    else if (role === "tpo") {
      await new TPO({
        userId: user._id,
        name,
        email,
        profilePic,
      }).save();
    }

    res.status(201).json({ success: true, message: `${role} registered successfully`, profilePic });
  } catch (error) {
    console.error(" Error in registration:", error);
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

// Login User (Student, TPO, Company)
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    //  Find User
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    //  Compare Password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Invalid credentials" });
    }

    //  Generate JWT
    const token = generateToken(user);

    res.json({ success: true, message: "Login successful", token, user });
  } catch (error) {
    console.error(" Error in login:", error);
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};
