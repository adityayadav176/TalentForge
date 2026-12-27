import { getCreditLimit } from "../controllers/rateLimiter.controller.js";
import { Router } from "express"
import { authUser } from "../middlewares/auth.middleware.js";

const router = Router();
router.post("/credit", authUser, getCreditLimit);
export default router;