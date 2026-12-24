import { User } from "../models/user.model.js";
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { TokenBlacklist } from "../models/blacklist.model.js";

/**
 * @name registerUser
 * @description register a new user
 * @access public
 */

const registerUser = async(req, res) => {
    const {email, username, password} = req.body;
    
    if(!email || !username || !password) {
        return res.status(400).json({
            message: "Email, Username, Password is Required"
        })
    }

    const ExUser = await User.findOne({
        $or: [{username}, {email}],
    })

    if(ExUser) {
        return res.status(400).json({
            message: "Account already exists with this email address or username"
        })
    }

    const hash = await bcrypt.hash(password, 10);

    const user = await User.create({
        username,
        password: hash,
        email
    })

    const token = jwt.sign(
        {id: user._id, username: user.name},
        process.env.JWT_SECRET,
        {expiresIn: "1d"}
    )

    res.cookie("token", token);

    res.status(201).json({
        message: "User Created Successfully",
        id: user._id,
        username: user.username,
        email: user.email,
    })
}

/**
 * @name loginUser
 * @description login a user using username email password
 * @access public
 */

const loginUser = async(req, res) => {
    const {email, password} = req.body;

    const user = await User.findOne({email});

    if(!user) {
        return res.status(404).json({
            message: "Invalid Credentials"
        })
    };

    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if(!isPasswordCorrect) {
        return res.status(400).json({
            message: "Invalid Credentials"
        })
    };

    const token = jwt.sign(
        {id: user._id, username: user.username},
        process.env.JWT_SECRET,
        {expiresIn: "1d"}
    )

    if(!token) {
        return res.status(500).json({
            message: "Something went wrong while generating Token"
        })
    };

    res.cookie("token", token);
    res.status(200).json({
        message: "User Logged In Successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}

/**
 * @name logout
 * @description Logout current user
 * @access public
 */

const logout = async (req, res) => {
    try {
        const {token} = req.cookies;

        if (token) {
            await TokenBlacklist.create({ token });
        }

        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "none",
            path: "/"
        });

        return res.status(200).json({
            success: true,
            message: "User logged out successfully"
        });

    } catch (error) {
        console.log(error);
        
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

/**
 * 
 * @name getme  
 * @description get me
 * @access protected
 */

const getMe = async(req, res) => {
    const user = await User.findById(req.user._id);

    if(!user) {
        return res.status(404).json({
            success: false,
            message: "User Not Found"
        })
    }

    return res.status(200).json({
        message: "User Found SuccessFully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}



export {
    registerUser,
    loginUser,
    logout,
    getMe
}