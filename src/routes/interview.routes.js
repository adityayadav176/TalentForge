import { Router } from 'express';
import { authUser } from '../middlewares/auth.middleware.js';
import { generateReport, getAllInterview, getInterviewReportById } from '../controllers/Interview.controller.js';
import  upload  from '../middlewares/multer.middleware.js';

const router = Router()
router.post("/", authUser, upload.single("resume"), generateReport);
router.get("/report/:interviewId", authUser, getInterviewReportById)
router.get("/reports/interview", authUser, getAllInterview)
export default router;