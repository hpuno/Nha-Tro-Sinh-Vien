const express = require("express");
const router = express.Router();
const controller = require("../../controller/admin/bill.controller");

router.get("/", controller.index);
router.get("/create", controller.create);
router.post("/create", controller.createPost);
router.delete("/delete/:id", controller.delete);
router.get("/detail/:id", controller.detail);
router.patch("/change-paid/:id", controller.changePaid);
module.exports = router;
