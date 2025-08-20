import express from "express";
import path from "path";
import cookieParser from "cookie-parser";
import bodyParser from "body-parser";
import userRoute from "./routes/user.route.js";
import { connectDB } from "./config/DBconnect.js";
import { fileURLToPath } from 'url';
import jwt from "jsonwebtoken";
import axios from "axios";

// Import userModel and jwt_secret from absolute paths or central module
import { userModel } from "./models/user.model.js";
const jwt_secret = "vssslkaueafhabakjb";

const app = express();
const PORT = 8000;

// To get __dirname in ES module format
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Connect to MongoDB
connectDB("mongodb://127.0.0.1:27017/fina");

// Set EJS as the view engine and specify views directory
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Middleware to parse form and JSON bodies
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Cookie parser middleware
app.use(cookieParser());

// Serve static files (CSS, JS, images) from the public folder inside views
app.use(express.static(path.join(__dirname, 'views/public')));

// Use your existing user routes
app.use("/", userRoute);

// POST /predict route: call Python API, update user's credit score, render result
app.post('/predict', async (req, res) => {
  try {
    const formData = req.body;

    // Call your external Python ML API
    const response = await axios.post('http://localhost:5000/predict', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });

    const prediction = response.data.prediction;

    // Get JWT token from cookie to identify user
    const token = req.cookies.uid;
    if (token) {
      const decoded = jwt.verify(token, jwt_secret);
      const userId = decoded.userID;

      // Update user credit score in MongoDB
      await userModel.findByIdAndUpdate(userId, { credit_score: prediction });
    }

    // Render prediction page with result
    res.render('predict', { prediction });

  } catch (error) {
    console.error("Error in /predict route:", error);
    res.render('predict', { prediction: 'Error making prediction' });
  }
});

// Example route for AI content generation
app.post('/generate-content', async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  try {
    const aiContent = await generateAIContent(prompt);
    res.json({ text: aiContent });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate AI content' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server started at http://localhost:${PORT}`);
});
