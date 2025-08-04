
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config(); // Load .env variables early

export const adminMiddleware = (req, res, next) => {
  console.log("💡 Admin Middleware Triggered");

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    console.warn("❌ No Bearer token found");
    return res.status(401).json({ message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];
  console.log("🔐 Token Extracted:", token);

  try {
   
const decoded = jwt.verify(token, process.env.JWT_ADMIN_PASSWORD);
console.log("🧪 VERIFYING JWT with secret:", process.env.JWT_ADMIN_PASSWORD);
1


  console.log("✅ JWT Decoded:", decoded);
    req.adminid = decoded.id; // attach to request
    req.role = decoded.role; // attach role to request
    console.log("✅ Token verified:", decoded);
    console.log("🔗 Admin ID attached to request:", req.adminid);
    next();
  } catch (error) {
    console.error("❌ JWT verification error:", error.message);
    return res.status(403).json({ message: "Invalid token" });
  }
};

export default adminMiddleware;
