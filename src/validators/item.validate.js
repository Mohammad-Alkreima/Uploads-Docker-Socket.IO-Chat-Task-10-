const { body, param } = require("express-validator");
const validate = require("../middlewares/validate");

const addItem = [
    body("title")
        .trim()
        .notEmpty().withMessage("title is required")
        .isString().withMessage("title must be string")
        .escape(),

    body("image")
        .trim()
        .notEmpty().withMessage("image is required")
        .isURL({ 
            require_tld: false, // يسمح بـ localhost دون الحاجة لـ .com أو ما شابه
            allow_underscores: true 
        }).withMessage("put an image url"),

    validate
]

const updateItem = [
    body("title")
        .optional({checkFalsy: true})
        .trim()
        .isString().withMessage("title must be string")
        .escape(),

    body("image")
        .optional({checkFalsy: true})
        .trim()
        .isURL({ 
            require_tld: false, // يسمح بـ localhost دون الحاجة لـ .com أو ما شابه
            allow_underscores: true 
        }).withMessage("put an image url"),

    validate
]

const checkId = [
    param("id")
        .isMongoId().withMessage("invalid Id"),

    validate
]

module.exports = {
    addItem,
    updateItem,
    checkId
};