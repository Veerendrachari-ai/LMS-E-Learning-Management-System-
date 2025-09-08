import TryCatch from "../middleware/TryCatch.js";
import { Courses } from "../models/Courses.js";
import { Lecture } from "../models/Lecture.js";
import { User } from "../models/user.js";
import Payment from "../models/Payment.js";
import mongoose from "mongoose";

export const getAllCourses = TryCatch(async (req, res) => {
  const courses = await Courses.find();
  res.json({ courses });
});

export const getSingleCourse = TryCatch(async (req, res) => {
  const course = await Courses.findById(req.params.id);
  res.json({ course });
});

export const fetchLectures = TryCatch(async (req, res) => {
  const lectures = await Lecture.find({ course: req.params.id });
  const user = await User.findById(req.user._id);

  if (user.role === "admin") {
    return res.json({ lectures });
  }

  if (!user.subscriptions.includes(req.params.id)) {
    return res.status(400).json({ message: "You have not subscribed to this course" });
}

  res.json({ lectures });
});

export const fetchLecture = TryCatch(async (req, res) => {
  const lecture = await Lecture.findById(req.params.id);
  const user = await User.findById(req.user._id);

  if (user.role === "admin") {
    return res.json({ lecture });
  }

  if (!user.subscriptions.includes(lecture.course.toString())) {
    return res.status(400).json({ message: "You have not subscribed to this course" });
  }

  res.json({ lecture });
});

export const getMyCourses = TryCatch(async (req, res) => {
  const courses = await Courses.find({ _id: { $in: req.user.subscriptions } });
  res.json({ courses });
});

export const checkout = TryCatch(async (req, res) => {
  const user = await User.findById(req.user._id);
  const course = await Courses.findById(req.params.id);

  if (user.subscriptions.includes(course._id.toString())) {
    return res.status(400).json({ message: "You already have this course" });
  }

  const stripe = req.app.get("stripe");

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: "inr",
          product_data: { name: course.title },
          unit_amount: course.price * 100,
        },
        quantity: 1,
      },
    ],
    mode: "payment",
    success_url: `${process.env.CLIENT_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}&courseId=${course._id}`,
    cancel_url: `${process.env.CLIENT_URL}/payment-failed`,
  });

  res.status(201).json({ id: session.id, url: session.url, course });
});

export const paymentVerification = async (req, res) => {
  try {
    const { session_id, courseId } = req.body;
    const userId = req.user._id;

    if (!session_id || !courseId) {
      return res.status(400).json({ message: "Missing session or course" });
    }

    const payment = await Payment.create({
      sessionId: session_id,
      user: userId,
      course: courseId,
      amount: course.price,
      status: "paid",
    });

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $addToSet: { subscriptions: new mongoose.Types.ObjectId(courseId) } },
      { new: true }
    ).populate("subscriptions");

    console.log("✅ Updated User:", updatedUser);

    res.status(200).json({
      message: "Payment verified successfully",
      payment,
      subscriptions: updatedUser.subscriptions,
    });
  } catch (err) {
    console.error("❌ Payment Verification Error:", err);
    res.status(500).json({ message: err.message });
  }
};
