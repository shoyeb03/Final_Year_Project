const jwt = require("jsonwebtoken");
const User = require("../models/User");

const authMiddleware = async (req, res, next) => {
  let token;

  //  Check for Bearer Token
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];

      //  Verify and decode token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      //  Find user (optional if you're not using full object)
      const user = await User.findById(decoded.id).select("-password");

      if (!user) {
        return res.status(401).json({ message: "User not found" });
      }

      //  Only attach user ID to req.user
      req.user = { id: user._id };

      next();
    } catch (error) {
      return res.status(401).json({ message: "Invalid Token" });
    }
  } else {
    return res.status(401).json({ message: "Not Authorized, No Token" });
  }
};

module.exports = authMiddleware;
