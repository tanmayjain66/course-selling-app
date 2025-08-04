import express from 'express'
import { createCourse, updateCourse ,deleteCourse, getCourses, courseDetails,buyCourse} from '../controllers/course.controller.js';
import { get } from 'mongoose';
import userMiddleware from '../middlewares/user.mid.js';
import adminMiddleware from '../middlewares/admin.mid.js';


const router = express.Router();
router.post("/create",adminMiddleware,createCourse);
router.put("/update/:courseid",adminMiddleware, updateCourse);
router.delete("/delete/:courseid", adminMiddleware,deleteCourse);
router.get("/courses",getCourses);
router.get("/:courseid",courseDetails);

router.post("/buy/:courseid",userMiddleware,buyCourse);
export default router;

