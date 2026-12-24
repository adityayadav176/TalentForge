import express, {Router} from "express"
import { getMe, loginUser, logout, registerUser } from "../controllers/auth.controller.js";
import { authUser } from "../middlewares/auth.middleware.js";

const router = Router();

/**
 * @route Post /register
 * @description Register new user
 * @access public
 */

router.post("/register", registerUser);

/**
 * @route POST /login
 * @description login user
 * @access public
 */

router.post("/login", loginUser);

/**
 * @route POST /logout
 * @description Logout user
 * @access public
 */

router.post("/logout", logout);

/**
 * @route GET /get-me
 * @description get the current user
 * @access protected
 */

router.get("/get-me",authUser, getMe);


export default router;