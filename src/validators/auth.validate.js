const validate = require("../middlewares/validate");
const { body } = require("express-validator");
const User = require("../models/User");

const signupVaildation = [
    body("name")
        .trim()
        .notEmpty().withMessage("name is required")
        .isString().withMessage("name must be string")
        .escape(),
    
    body("email")
        .notEmpty().withMessage("email is required")
        .isEmail().withMessage("invalid email")
        .isString().withMessage("email must be string")
        .normalizeEmail()
        .custom(async(email) => {
            const user = await User.findOne({email});
            if(user) {
                throw new Error("This Email Already Exist");
            }
            return true;
        })
        .escape(),
    
    body("password")
        .trim()
        .isString().withMessage("Password Must Be String")
        .isStrongPassword({
            minLength: 8,
            minLowercase: 1,
            minUppercase: 1,
            minNumbers: 1,
            minSymbols: 1
        }).withMessage("Password Is Weak")
        .escape(),

    validate
];

const loginVaildation = [
    body("email")
        .trim()
        .notEmpty().withMessage("email is required")
        .isString().withMessage("Email Must Be String")
        .isEmail().withMessage("Invalid Email")
        .normalizeEmail()
        .escape(),

    body("password")
        .trim()
        .notEmpty().withMessage("password cannot be empty")
        .isString().withMessage("Password must be string")
        .escape(),

    validate
]

module.exports = {
    signupVaildation,
    loginVaildation
}