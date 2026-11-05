const express = require("express");
const router = express.Router();
const controller = require("../../controller/client/bill.controller");

router.get("/", controller.index);
router.get("/payment/:id", controller.payment);

module.exports = router;
