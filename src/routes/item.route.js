const express = require("express");
const router = express.Router();

const asyncHandler = require("../utils/asyncHandler");
const itemController = require("../controllers/item.controller");
const {checkId, addItem, updateItem} = require("../validators/item.validate");

router.get("/", asyncHandler(itemController.getAll));
router.get("/:id", [checkId], asyncHandler(itemController.getOne));
router.post("/", [addItem], asyncHandler(itemController.add));
router.put("/:id", [checkId, updateItem], asyncHandler(itemController.update));
router.delete("/:id", [checkId], asyncHandler(itemController.remove));

module.exports = router;