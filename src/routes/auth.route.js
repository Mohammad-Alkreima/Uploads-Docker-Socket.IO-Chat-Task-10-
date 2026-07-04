const express = require("express");
const router = express.Router();

const asyncHandler = require("../utils/asyncHandler");
const authController = require("../controllers/auth.controller");
const auth = require("../middlewares/auth");
const { signupVaildation, loginVaildation } = require("../validators/auth.validate");

router.post("/signup", [signupVaildation], asyncHandler(authController.signup));
router.post("/login", [loginVaildation], asyncHandler(authController.login));
router.post("/logout", [auth], asyncHandler(authController.logout));
router.get("/profile", [auth], asyncHandler(authController.profile));

module.exports = router;