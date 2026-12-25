import { Router } from 'express';
import { authUser } from '../middlewares/auth.middleware.js';
import { generateReport } from '../controllers/Interview.controller.js';
import { upload } from '../middlewares/multer.middleware.js';

const router = Router()
router.post("/", authUser, upload.single("resume"), generateReport);
export default router;