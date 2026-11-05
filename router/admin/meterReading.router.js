const express = require("express");
const router = express.Router();
const controller = require("../../controller/admin/meterReading.controller");
const storageHelper = require("../../helper/storage.helper");
const multer = require("multer");
const upload = multer({ storage: storageHelper.storageHelper() });
const uploadCloud = require("../../middleware/uploadCloud.middlaware");
const removeUpload = require("../../middleware/removeUpload.middleware");

router.get("/", controller.index);
router.get("/create", controller.create);
router.post(
  "/create",
  upload.fields([
    { name: "GCS_ANH_DIEN", maxCount: 1 },
    { name: "GCS_ANH_NUOC", maxCount: 1 },
  ]),
  uploadCloud.meterReading,
  removeUpload.removeImages,
  controller.createPost,
);
router.get("/detail/:TP_ID/:THANGNAM", controller.detail);
router.get("/edit/:TP_ID/:THANGNAM", controller.edit);
router.patch(
  "/edit/:TP_ID/:THANGNAM",
  upload.fields([
    { name: "GCS_ANH_DIEN", maxCount: 1 },
    { name: "GCS_ANH_NUOC", maxCount: 1 },
  ]),
  uploadCloud.meterReading,
  removeUpload.removeImages,
  controller.editPatch,
);
router.delete("/delete/:TP_ID/:THANGNAM", controller.delete);
module.exports = router;
