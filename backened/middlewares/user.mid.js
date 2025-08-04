import { config } from "dotenv";
config();
import jwt  from "jsonwebtoken";


function userMiddleware(req, res, next) {
    console.log("User Middleware Invoked");
    
    const authHeader = req.headers.authorization;
    console.log("Authorization Header:", authHeader);

    if(!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "No token provided" });
    }
    const token = authHeader.split(" ")[1];
    console.log("Token:" , token);
    try {
        const decoded = jwt.verify(token, process.env.JWT_USER_PASSWORD);
        console.log("Decoded Token:" , decoded);
        //req.userid = decoded.id;// Attach user info to request object
        req.userid = decoded.id;

        next(); // Proceed to the next middleware or route handler
    } catch (error) {
        console.error("Token verification error:", error);
        return res.status(403).json({ message: "Invalid token" });
    }
}
export default userMiddleware;

