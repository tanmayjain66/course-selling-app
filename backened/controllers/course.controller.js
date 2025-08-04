import { Course } from "../models/course.model.js";
import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import { Purchase } from "../models/purchase.model.js";
import Stripe from "stripe";

import config from "../config.js";

export const createCourse = async (req, res, next) => {
  const adminid  = req.adminid;
  console.log("Create Course Request:", req.body);   
try{
  const { title, description, price } = req.body;
    if (!title || !description || !price) {
      return res.status(400).json({ error: "All fields are required" });
    }

    if (!req.files || !req.files.image) {
      return res.status(400).json({ error: "No image file uploaded" });
    }

    const { image } = req.files;

    const allowedFormats = ["image/png", "image/jpeg"];
    if (!allowedFormats.includes(image.mimetype)) {
      if (fs.existsSync(image.tempFilePath)) fs.unlinkSync(image.tempFilePath);
      return res
        .status(400)
        .json({ error: "Only JPEG and PNG formats are allowed." });
    }

    const cloud_response = await cloudinary.uploader.upload(image.tempFilePath);

    if (fs.existsSync(image.tempFilePath)) fs.unlinkSync(image.tempFilePath);

    if (!cloud_response || cloud_response.error) {
      return res
        .status(500)
        .json({ error: "Error uploading image to Cloudinary" });
    }

    const course = await Course.create({
      title,
      description,
      price,
      image: {
        public_id: cloud_response.public_id,
        url: cloud_response.secure_url,
      },
      creatorId: adminid,
    });

    return res.status(201).json({
      message: "Course created successfully",
      course,
    });


  } catch (error) {
    console.error("Create Course Error:", error);

    if (!res.headersSent) {
      return res.status(500).json({ error: "Internal Server Error" });
    } else {
      res.end(); // prevent crash
      return next(error); // allow global error handler
    }
  }
};
export const updateCourse = async (req, res) => {
  const  adminid  = req.adminid;
const { courseid } = req.params;
  const { title, description, price,image } = req.body;
  try {
    const courseSearch = await Course.findById(courseid);
    if (!courseSearch) {
      return res.status(404).json({ error: "Course not found" });
    }
    const course = await Course.updateOne({
        _id: courseid,
        creatorId: adminid,
    }, {
      title,
      description,
      price,
      image: {
        public_id: image?.public_id,
        url: image?.url,
      }
    });
    res.status(201).json({
      message: "Course updated successfully",course});
  }
  catch (error) {
    console.error("Update Course Error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }


};
export const deleteCourse = async (req, res) => {
  const adminid  = req.adminid;
  const { courseid } = req.params;
  try {
    const course = await Course.findByIdAndDelete({
      _id: courseid,
      creatorId: adminid,

    })
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }
    return res.status(201).json({
      message: "Course deleted successfully"
    });
   
  }
  catch (error) {
    console.log("Delete Course Error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};
export const getCourses = async (req, res) => {
  try{
    const courses = await Course.find({});
     
    res.status(201).json({courses});
  }
  catch (error) {
    console.error("Error to get Courses:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
}
export const courseDetails = async (req, res) => {
  const { courseid } = req.params;
  try {
    const course = await Course.findById(courseid);
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }
    res.status(200).json({ courses: course });
    
  } catch (error) {
    console.error("Error fetching course details:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};


const stripe=new Stripe(config.STRIPE_SECRET_KEY);
//console.log(config.STRIPE_SECRET_KEY);


export const buyCourse = async (req, res) => {
console.log("Buy Course ");
  const  userid  = req.userid;
  const  courseid  = req.params.courseid;
  console.log("📌 User ID:", userid);
  console.log("📌 Course ID:", courseid);

  if (!userid) {
    return res.status(401).json({ errors: "User not authenticated" });
  }

  try {
    const course = await Course.findById(courseid);
    if (!course) {
      return res.status(404).json({ errors: "Course not found" });
    }

    const existingPurchase = await Purchase.findOne({ userId: userid, courseId: courseid });
    if (existingPurchase) {
      return res.status(400).json({ errors: "Course already purchased" });
    }
    //stripe
    const amount=course.price;

    const paymentIntent = await stripe.paymentIntents.create({
    amount:amount,
    currency: "usd",
    //currency:"gbp"
    payment_method_types: ['card'],
  });

    const newPurchase = new Purchase({ userId: userid, courseId: courseid });
    await newPurchase.save();

    res.status(200).json({ message: "Course purchased successfully",
      course,
        clientSecret: paymentIntent.client_secret

     });
  } catch (error) {
    console.error("Error in purchasing the course:", error);
    return res.status(500).json({ errors: "Error in purchasing" });
  }
};
