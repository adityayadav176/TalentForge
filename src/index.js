import express from "express";
import AuthRouter from "./routes/auth.route.js"
import cookieParser from "cookie-parser";
import cors from "cors"

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin: ["http://localhost:5173"],
    credentials: true
}))

app.use("/api/auth", AuthRouter);

export {app};