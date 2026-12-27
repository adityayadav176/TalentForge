const buckets  = new Map();

export const tokenBucket = ({capacity = 5, refillInterval = 60 * 1000} = {}) => {
    return (req, res, next) => {
        try {
            const key = req.user?.id?.toString() || req.ip;

            const now = Date.now();

            let bucket = buckets.get(key);

            if(!bucket) {
                bucket = {
                    tokens: capacity,
                    lastRefill: now
                }
            }

            // Calculate elapsed time
            const elapsedTime = now - bucket.lastRefill;

            // Calculate tokens to refill

            const tokensToAdd = Math.floor(elapsedTime / refillInterval);

            // Refill token without exceeding capacity

            if(tokensToAdd > 0) {
                bucket.tokens = Math.min(capacity, bucket.tokens + tokensToAdd);
                bucket.lastRefill += tokensToAdd * refillInterval;
            }

            // Check available token

            if(bucket.tokens < 1) {
                const retryAfter = Math.ceil((refillInterval - (now - bucket.lastRefill)) / 1000);
                buckets.set(key, bucket);
                res.set("Retry-After", String(Math.max(1, retryAfter)));
                return res.status(429).json({
                    success: false,
                    message: "Too Many requests. Please Try again later.",
                    retryAfter: Math.max(1, retryAfter)
                })
            }
            // Consume one token
            bucket.tokens -= 1;

            // Save updated bucket
            buckets.set(key, bucket);

            // Continue to controller
            next();
        } catch (error) {
            console.error("Token Bucket Error: ", error);
            return res.status(500).json({
                success: false,
                message: "Rate limiter internal error"
            })
        }
    } 
}

export const getCredit = (userId) => {
    const bucket = buckets.get(userId.toString());

    if(!bucket) {
        return {
            remainingTokens: 2,
            limitReached: false,
        }
    }

    return {remainingTokens: bucket.tokens, limitReached: bucket.tokens < 1}
}