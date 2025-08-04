import {User} from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {z} from "zod";
import config from "../config.js";
import { Purchase } from "../models/purchase.model.js";
import { Course } from "../models/course.model.js";


export const signup = async (req, res) => {
 const { firstName, lastName, email, password } = req.body;

    const userSchema = z.object({
  firstName: z.string().min(3, { message: "First name must be at least 3 characters long" }).max(50),
lastName: z.string().min(3, { message: "Last name must be at least 3 characters long" }).max(50),
 email: z.string().email({ message: "Invalid email format" }),
password: z.string().min(6, { message: "Password must be at least 6 characters long" }),
});

const validateData = userSchema.safeParse(req.body);
if (!validateData.success) {
    return res.status(400).json({ errors: validateData.error.issues.map(issue => issue.message)  });
}

 
const hashedPassword = await bcrypt.hash(password, 10)



    try {
        const existingUser = await User.findOne({email: email });
    
    if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
    }
    const newuser = new User({
        firstName,
        lastName,
        email,
        password: hashedPassword
    });
    await newuser.save();
    res.status(201).json({ message: "Signup Succeeded",newuser});

}
catch (error) {
    console.error("Signup Error:", error);
    return res.status(500).json({ error: "Error in Signup" });
}
};
// export const login = async (req, res) => {

//     const { email, password } = req.body;

//     try {
//         const user = await User.findOne({ email: email });
//         const ispasswordcorrect = await bcrypt.compare(password, user.password)
//         if (!user || !ispasswordcorrect) {
//             return res.status(403).json({ message: "Invalid email or password" });
//         }

//  //jwt tokenn
//         const token = jwt.sign( {
//             id: user._id ,
            
//     },
//     config.JWT_USER_PASSWORD,
//     { expiresIn: "1d" }
//     );
//     const cookieOptions = {
//         httpOnly: true,
//        expires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 day
//         secure: process.env.NODE_ENV === "production", // Use secure cookies in production
//         sameSite: "Strict"
//     }


//      //set cookie

//     res.cookie("jwt", token, cookieOptions);

//      //send response
// res.status(201).json({ message: "Login Successful", user,token });

         
//     } catch (error) {
//         console.error("Login Error:", error);
//         return res.status(500).json({ error: "Error in Login" });
//     }
// };
export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Check if both fields are provided
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email });

    // ✅ First check if user exists before comparing password
    if (!user) {
      return res.status(403).json({ message: "Invalid email or password" });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(403).json({ message: "Invalid email or password" });
    }

    // ✅ Generate JWT
    const token = jwt.sign(
      { id: user._id },
      config.JWT_USER_PASSWORD,
      { expiresIn: "1d" }
    );

    const cookieOptions = {
      httpOnly: true,
      expires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 day
      secure: process.env.NODE_ENV === "production",
      sameSite: "Strict",
    };

    // ✅ Set cookie
    res.cookie("jwt", token, cookieOptions);

    // ✅ Send response
    return res.status(200).json({
      message: "Login Successful",
      user,
      token,
    });

  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({ error: "Error in Login" });
  }
};

export const logout = (req, res) => {
    try {
        if(!req.cookies.jwt) {
            return res.status(401).json({ errors: "kindky login first" });
        }
        res.clearCookie("jwt");
        res.status(200).json({ message: "Logout Successful" });
    } catch (error) {
        console.error("Logout Error:", error);
        return res.status(500).json({ error: "Error in Logout" });
    }
    
};
export const purchases = async (req, res) =>{
    const  userid  = req.userid;
    try {
        const purchased = await Purchase.find({ userId: userid });
       let purchasedCoursesId = [];
       for (let i = 0; i < purchased.length; i++) {
            purchasedCoursesId.push(purchased[i].courseId);  //please check error here in course id
         }
         const courseData= await Course.find({
            _id: { $in: purchasedCoursesId}
        });
        res.status(200).json({ purchased, courseData });
    } catch (error) {
        console.error("Error fetching the purchases:", error);
        return res.status(500).json({ error: "Error fetching purchases" });
    }

}