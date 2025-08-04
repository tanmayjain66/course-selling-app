import React, { useEffect } from "react";
import { Link,useNavigate } from "react-router-dom";
import logo from "../assets/logo.webp";
import { FaFacebook, FaInstagram, FaTwitterSquare } from "react-icons/fa";
import axios from "axios";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import toast from "react-hot-toast";

function Home() {
  const [courses, setCourses] = React.useState([]);
  const [isLoggedIn, setIsLoggedIn] = React.useState(false);

//   useEffect(() => {
//   const token = localStorage.getItem("token");
//   if (token) {
//     // Optionally: verify token by calling `/me` or `/profile` endpoint
//     setIsLoggedIn(true);
//   } else {
//     setIsLoggedIn(false);
//   }
// }, []);
useEffect(() => {
  const token = localStorage.getItem("token");
  setIsLoggedIn(!!token);
}, []);



  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axios.get("http://localhost:4001/api/v1/course/courses",
          
          {withCredentials: true
      });
        console.log("Courses fetched successfully:", response.data);
       setCourses(response.data.courses); // ✅ Fix: Set only the array part

      } catch (error) {
        console.error("Error fetching courses:", error);
      }
    };
    fetchCourses();
  }, []);
  const navigate = useNavigate();


  const handlelogout = async () => {
  try {
   // const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("User"));
const token = user?.token;

    const response = await axios.get("http://localhost:4001/api/v1/user/logout", {
      headers: {
        Authorization: `Bearer ${token}`, // <-- Needed if backend uses auth middleware
      },
      withCredentials: true,
    });

    toast.success(response.data.message || "Logout successful");

    // Remove both token and user info
    localStorage.removeItem("token");
    localStorage.removeItem("User");

    setIsLoggedIn(false);
    navigate("/");
  } catch (error) {
    console.error("Error in logging out:", error);

    const msg = error?.response?.data?.message || error?.message || "Logout failed";
    toast.error(msg);
  }
};



  var settings = {
    dots: true,
    infinite: false,
    speed: 500,
    slidesToShow: 4,
    slidesToScroll: 1,
    initialSlide: 0,
    autoplay: true,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 2,
          infinite: true,
          dots: true
        }
      },
      {
        breakpoint: 600,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2,
          initialSlide: 2
        }
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1
        }
      }
    ]
  };

  return (
    <div className="bg-gradient-to-r from-indigo-100 to-violet-400">
      <div className=" container mx-auto p-5 flex flex-col justify-between">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={logo} alt="" className="w-12 h-12 rounded-full" />
            <h1 className="text-2xl text-orange-500 font-bold">CourseHeaven</h1>
          </div>
          <div className="space-x-4">
            {isLoggedIn ? (
              <button
                onClick={handlelogout}
                className="bg-red-500 text-white py-2 px-4 rounded-md hover:bg-red-600 transition duration-300"
              >
                Logout
              </button>
            ) : (
              <>
                <Link
                  to={"/login"}
                  className="bg-transparent border border-gray-500 p-1 text-sm md:text-md md:py-2 md:px-4 rounded-md"
                >
                  Login
                </Link>
                <Link
                  to={"/signup"}
                  className="bg-orange-500 p-1 text-sm md:text-md md:py-2 md:px-4 rounded-md"
                >
                  Signup
                </Link>
              </>
            )}
          </div>
        </header>

        <section className="text-center">
          <h1 className="text-2xl font-semibold text-orange-500">CourseHeaven</h1>
          <br />
          <p className="text-gray-600 mb-4">Sharpen your skills with courses crafted by experts</p>
          <div>
            <Link to ={"/Courses"} className="bg-green-400 text-white py-2 px-4 rounded-lg mt-4 mr-2 hover:bg-amber-500 transition duration-300">
              Explore Courses
            </Link>
            <Link to={"https://www.youtube.com/@LearnCodingOfficial"}className="bg-green-500 text-white py-2 px-4 rounded-lg mt-4 mr-2 hover:bg-amber-500 transition duration-300">
              Course Video
            </Link>
          </div>
        </section>

        <section>
          <Slider {...settings}>
          {
            courses.map((course) => (
              <div key={course._id} className="p-6">
                <div className="relative flex-shrink-0 w-58 transition-transform duration-300 transform hover:scale-90">
                  <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
                  <img 
  src={course.image?.url || "https://via.placeholder.com/300x200?text=No+Image"}
  alt={course.title}
  className="w-full h-40 object-cover rounded-md mb-4"
/>

                 <h2 className="text-xl font-semibold text-gray-800">{course.title}</h2>
                 <button className="mt-4 bg-orange-400 text-amber-50 py-2 px-4 rounded-full hover:bg-blue-400 duration-300">Enroll Now</button>

                
                  </div>
                </div>
              </div>
            ))
          }
          </Slider>
        </section>

        <hr className="my-2" />

        <footer className="mt-2">
          <div className="grid grid-cols-3 gap-9 text-center">
            <div className="flex flex-col items-center md:items-start">
              <div className="flex items-center gap-2">
                <img src={logo} alt="" className="w-12 h-12 rounded-full" />
                <h1 className="text-2xl text-orange-500 font-bold">CourseHeaven</h1>
              </div>

              <div className="mt-3 ml-4 md:ml-5">
                <p className="mb-2">FollowUs</p>
                <div className="flex space-x-4">
                  <a href=""><FaFacebook className="text-2xl hover:text-blue-400" /></a>
                  <a href=""><FaInstagram className="text-2xl hover:text-pink-400" /></a>
                  <a href=""><FaTwitterSquare className="text-2xl hover:text-blue-300" /></a>
                </div>
              </div>
            </div>

            <div className="items-center flex flex-col">
              <h3 className="text-lg font-semibold mb-4">Connects</h3>
              <ul className="space-y-2 text-indigo-500">
                <li className="hover:text-gray-700 cursor-pointer duration-300 active:text-indigo-100">YouTube - YoursCodeMania</li>
                <li className="hover:text-gray-700 cursor-pointer duration-300 active:text-indigo-100">Telegram - @yourscodemania</li>
                <li className="hover:text-gray-700 cursor-pointer duration-300 active:text-indigo-100">GitHub - utpcodemania</li>
              </ul>
            </div>

            <div className="items-center flex flex-col">
              <h3 className="text-lg font-semibold mb-4">Copyright © 2024</h3>
              <ul className="space-y-2 text-indigo-500">
                <li className="hover:text-gray-700 cursor-pointer duration-300 active:text-indigo-100">Terms & Conditions</li>
                <li className="hover:text-gray-700 cursor-pointer duration-300 active:text-indigo-100">Privacy Policy</li>
                <li className="hover:text-gray-700 cursor-pointer duration-300 active:text-indigo-100">Refund & Cancellation</li>
              </ul>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default Home;

