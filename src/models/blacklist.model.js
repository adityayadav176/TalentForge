import { mongoose, Schema } from 'mongoose';

const blackListToken = new Schema({
    token: {
        type: String,
        required: [true, "token is required to be added in blacklist"]
    }
}, {timestamps: true})

export const TokenBlacklist = new mongoose.model("TokenBlacklist", blackListToken); 