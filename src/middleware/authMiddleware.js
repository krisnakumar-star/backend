const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  const authorization = req.headers.authorization || "";
  if (!authorization.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Please sign in to continue" });
  }
  if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is not configured");
    return res.status(503).json({ message: "Authentication is temporarily unavailable" });
  }

  try {
    const token = authorization.slice(7).trim();
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (!user) return res.status(401).json({ message: "Account no longer exists" });
    req.user = user;
    return next();
  } catch (_error) {
    return res.status(401).json({ message: "Session expired. Please sign in again." });
  }
};

module.exports = { protect };
