import {User} from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {z} from "zod";
import config from "../config.js";
import { Admin } from "../models/admin.model.js";
import dotenv from "dotenv";
dotenv.config();
export const signup = async (req, res) => {
 const { firstName, lastName, email, password } = req.body;

    const adminSchema = z.object({
  firstName: z.string().min(3, { message: "First name must be at least 3 characters long" }).max(50),
lastName: z.string().min(3, { message: "Last name must be at least 3 characters long" }).max(50),
 email: z.string().email({ message: "Invalid email format" }),
password: z.string().min(6, { message: "Password must be at least 6 characters long" }),
});

const validateData = adminSchema.safeParse(req.body);
if (!validateData.success) {
    return res.status(400).json({ errors: validateData.error.issues.map(issue => issue.message)  });
}

 
const hashedPassword = await bcrypt.hash(password, 10)



    try {
        const existingAdmin = await Admin.findOne({email: email });
    
    if (existingAdmin) {
        return res.status(400).json({ message: "User already exists" });
    }
    const newadmin = new Admin({
        firstName,
        lastName,
        email,
        password: hashedPassword
    });
    await newadmin.save();
    res.status(201).json({ message: "Signup Succeeded",newadmin});

}
catch (error) {
    console.error("Signup Error:", error);
    return res.status(500).json({ error: "Error in Signup" });
}
};
// 
export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.status(403).json({ message: "Invalid email or password" });
    }

    const ispasswordcorrect = await bcrypt.compare(password, admin.password);
    if (!ispasswordcorrect) {
      return res.status(403).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: admin._id, role: "admin" },
      process.env.JWT_ADMIN_PASSWORD,
      { expiresIn: "1d" }
    );

    console.log("JWT signing secret:", process.env.JWT_ADMIN_PASSWORD);

    const cookieOptions = {
      httpOnly: true,
      expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
      secure: process.env.NODE_ENV === "production",
      sameSite: "Strict",
    };

    res.cookie("jwt", token, cookieOptions);

    // Optionally remove password from response
    const { password: _, ...safeAdmin } = admin._doc;

    res.status(201).json({ message: "Login Successful", admin: safeAdmin, token });
  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({ error: "Error in Login" });
  }
};

export const logout = async (req, res) => {
    try {
        if(!res.cookies.jwt) {
            return res.status(401).json({ errors: "kindky login first" });
        }
        res.clearCookie("jwt");
        res.status(200).json({ message: "Logout Successful" });
    } catch (error) {
        console.error("Logout Error:", error);
        return res.status(500).json({ error: "Error in Logout" });
    }
    
};
