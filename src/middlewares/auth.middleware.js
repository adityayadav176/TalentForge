
import jwt from "jsonwebtoken";
import { TokenBlacklist } from "../models/blacklist.model.js";

export const authUser = async (req, res, next) => {
    try {
        const { token } = req.cookies || {};

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized Access Denied"
            });
        }

        const isBlacklisted = await TokenBlacklist.findOne({ token });

        if (isBlacklisted) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized Access Denied"
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};
