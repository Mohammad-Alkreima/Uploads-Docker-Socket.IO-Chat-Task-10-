const express = require("express");
const router = express.Router();

const multer = require("multer");
const uploadController = require("../controllers/upload.controller");
const {uploadLocal, uploadCloud} = require("../middlewares/multer");
const asyncHandler = require("../utils/asyncHandler");

router.post("/local",[uploadLocal.single("file")], asyncHandler(uploadController.local));
router.post("/cloud",[uploadCloud.single("file")], asyncHandler(uploadController.external))

module.exports = router;