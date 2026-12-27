import { Router } from 'express';
import { authUser } from '../middlewares/auth.middleware.js';
import { generateReport, getAllInterview, getInterviewReportById } from '../controllers/Interview.controller.js';
import  upload  from '../middlewares/multer.middleware.js';
import { tokenBucket } from './../RateLimiter/TokenBucket.js';

const aiReportLimiter = tokenBucket({
    capacity: 1,
    refillInterval: 30 * 24 * 60 * 60 * 1000
});

const router = Router()
router.post("/", authUser, aiReportLimiter, upload.single("resume"), generateReport);
router.get("/report/:interviewId", authUser, getInterviewReportById)
router.get("/reports", authUser, getAllInterview);
export default router;