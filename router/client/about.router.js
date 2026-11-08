const express = require("express");
const router = express.Router();
const controller = require("../../controller/client/about.controller");

router.use("/", controller.index);

module.exports = router;
