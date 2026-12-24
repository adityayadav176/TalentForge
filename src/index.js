import express from "express";
import AuthRouter from "./routes/auth.route.js"
import cookieParser from "cookie-parser";

const app = express();
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", AuthRouter);

export {app};