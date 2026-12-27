import { getCredit } from "../RateLimiter/TokenBucket.js";

export const getCreditLimit = (req, res) => {
    const usage = getCredit(req.user.id);

    return res.status(200).json({
        success: false,
        ...usage
    })
}