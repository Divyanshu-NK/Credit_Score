import express from "express";
import { signin, signup } from "../controllers/user.controller.js";
import { checkForAuth } from "../middlewares/auth.middleware.js";
import axios from "axios";
import path from "path";
import { fileURLToPath } from "url";
import jwt from "jsonwebtoken";
import { userModel } from "../models/user.model.js";

const jwt_secret = "vssslkaueafhabakjb";
const router = express.Router();

// To get __dirname in ES module format
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

router.use("/home", checkForAuth);

router.get("/", (req, res) => {
  return res.redirect("/home");
});

router.get("/home", (req, res) => {
  return res.render("home");
});

router.get("/signin", (req, res) => {
  return res.render("signin");
});

router.get("/signup", (req, res) => {
  return res.render("signup");
});

router.get("/logout", (req, res) => {
  return res.clearCookie("uid").redirect("/signin");
});

router.post("/signup", signup);

router.post("/signin", signin);

// GET route to render the predict page (initial blank form)
router.get('/predict', (req, res) => {
  // Render EJS predict view with no prediction initially
  res.render('predict', { prediction: null });
});

// POST /predict route that calls Python API and stores credit score
router.post('/predict', async (req, res) => {
  try {
    const formData = req.body;

    // Send data to Python Flask API
    const response = await axios.post('http://localhost:5000/predict', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });

    const prediction = response.data.prediction;

    // Get JWT token from cookie
    const token = req.cookies.uid;
    if (token) {
      // Verify token and get user ID
      const decoded = jwt.verify(token, jwt_secret);
      const userId = decoded.userID;

      // Update user's credit_score in the database
      await userModel.findByIdAndUpdate(userId, { credit_score: prediction });
    }

    // Render the prediction page with the prediction result
    res.render('predict', { prediction });

  } catch (error) {
    console.error("Error in /predict route:", error);
    res.render('predict', { prediction: 'Error making prediction' });
  }
});

export default router;
