import express from "express";  
import connectDb from "./config/db.js";
import cookieParser from "cookie-parser";
import cors from "cors";
const app = express(); 

import "dotenv/config";

const PORT = process.env.PORT || 3000;


// CORS middleware
const corsOptions = {
  origin: process.env.FRONTEND_URL,
  credentials: true,
};
app.use(cors(corsOptions));

app.use(express.json());

app.use(cookieParser());

import userRoute from "./routes/user.route.js";

// API's
app.use("/api/v1/user", userRoute);

app.listen(PORT, () => {
  connectDb();
  console.log(`Server is running on PORT ${PORT}`);
});

