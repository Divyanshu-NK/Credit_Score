import mongoose from "mongoose";

const dburl = "mongodb://localhost:27017";

export const connectDB = async () => {
  try {
    await mongoose.connect(dburl, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ Database connected successfully!");
  } catch (error) {
    console.log("❌ Error connecting database:", error);
  }
};
