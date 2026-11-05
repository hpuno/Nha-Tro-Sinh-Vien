const express = require("express");
const router = express.Router();
const controller = require("../../controller/client/sepay.controller");

router.post("/webhook", controller.webhook);

module.exports = router;
