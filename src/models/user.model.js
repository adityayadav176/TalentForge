
import mongoose, { Schema } from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    isVerified: {
        type: Boolean,
        default: false,
    },
    username: {
        type: String,
        unique: true,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        unique: true,
        required: true,
        lowercase: true,
        trim: true,
    },
    password: {
        type: String,
        select: false,
        required: function () {
            return this.authProvider === "local";
        }
    },
    authProvider: {
        type: String,
        enum: ["local", "google"],
        default: "local"
    }
}, {
    timestamps: true
});

// Password hashing middleware
userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;

    this.password = await bcrypt.hash(this.password, 10);
});

// Password comparison method
userSchema.methods.IsPasswordCorrect = async function (password) {
    return bcrypt.compare(password, this.password);
};

// Compile model AFTER middleware and methods
export const User = mongoose.model("User", userSchema);
