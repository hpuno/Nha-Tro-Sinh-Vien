const express = require("express");
const router = express.Router();
const controller = require("../../controller/admin/rental.controller");

router.get("/", controller.index);
router.patch("/change-status/:status/:id", controller.changeStatus);
router.delete("/delete/:id", controller.delete);
router.get("/detail/:id", controller.detail);
router.get("/edit/:id", controller.edit);
router.patch("/edit/:id", controller.editPatch);

module.exports = router;
