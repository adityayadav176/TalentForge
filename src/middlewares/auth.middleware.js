import  jwt  from 'jsonwebtoken';
import { TokenBlacklist } from '../models/blacklist.model.js';


export const authUser = async(req, res, next) => {
    const {token} = req.cookies;

    if(!token) {
        return res.status(401).json({
            message: "Unauthorized Access Denied"
        })
    }

    const isBlacklisted = await TokenBlacklist.findOne({token});

    if(isBlacklisted) {
        return res.status(401).json({
            message: "Unauthorized Access Denied",
        })
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if(!decoded) {
            return res.status(401).json({
                message: "Unauthorized Access Denied",
            })
        }

        req.user = decoded
        next()
    } catch (error) {
        return res.status(401).json({
            message: "Invalid Token"
        })
    }
}

