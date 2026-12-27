import express from "express";
import AuthRouter from "./routes/auth.route.js"
import cookieParser from "cookie-parser";
import cors from "cors"
import InterviewRouter from "./routes/interview.routes.js"
import CreditRoute from "./routes/rateLimiter.route.js"
const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin: process.env.FrontendURL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "TalentForge backend is running"
    });
});
app.use("/api/limit", CreditRoute)
app.use("/api/auth", AuthRouter);
app.use("/api/interview", InterviewRouter);
export {app};