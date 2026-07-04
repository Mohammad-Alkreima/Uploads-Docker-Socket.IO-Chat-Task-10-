const passwordService = require("../utils/passwordService");
const jwtService = require("../utils/jwtService");
const cookiesService = require("../utils/cookiesService");
const User = require("../models/User");

class AuthController {
    signup = async(req, res) => {
        const {name, email, password} = req.body;

        const hashed = await passwordService.hash(password);

        let user = await User.create({name, email, password: hashed});
        user = user.toObject();
        delete user.password;

        res.status(201).json({
            message: "Create Account Successfully",
            user
        })
    }

    login = async(req, res) => {
        const {email, password} = req.body;

        let user = await User.findOne({email});
        if(!user) {
            return res.status(400).json("Invalid Data");
        }

        const isVerified = await passwordService.compare(password, user.password);
        if(!isVerified) {
            return res.status(400).json("Invalid Data");
        }

        const token = jwtService.generateAccessToken({
            id: user._id,
            email: user.email,
            role: user.role
        });

        const refreshToken = jwtService.generateRefreshToken({
            id: user._id,
            email: user.email,
            role: user.role
        });

        user = user.toObject();
        delete user.password;

        cookiesService.setAccessToken(res, token);
        cookiesService.setRefreshToken(res, refreshToken);

        res.status(201).json({
            message: "Logged Successfully",
            user
        });
    }

    logout = async(req, res) => {
        cookiesService.clearTokens(res);
        res.status(201).json({
            message: "Logged out Successfully"
        });
    }

    profile = async(req, res) => {
        const id = req._user.id;
        const user = await User.findById(id);
        if(!user) {
            return res.status(404).json({
                mesage: "Not Found"
            })
        }

        return res.status(200).json({
            mesage: "Done",
            user
        })
    }
};

module.exports = new AuthController();