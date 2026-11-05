const cloudinary = require("cloudinary").v2;

module.exports.khach_thue = async (req, res, next) => {
  if (req.file) {
    const img = req.file.path;
    const result = await cloudinary.uploader.upload(img);
    req.body.KT_ANH = result.url;
  }
  next();
};

module.exports.housing = async (req, res, next) => {
  if (req.file) {
    const img = req.file.path;
    const result = await cloudinary.uploader.upload(img);
    req.body.NT_ANH = result.url;
  }
  next();
};

module.exports.employee = async (req, res, next) => {
  if (req.file) {
    const img = req.file.path;
    const result = await cloudinary.uploader.upload(img);
    req.body.NV_ANH = result.url;
  }
  next();
};

module.exports.room = async (req, res, next) => {
  if (req.file) {
    const img = req.file.path;
    const result = await cloudinary.uploader.upload(img);
    req.body.P_ANH = result.url;
  }
  next();
};

module.exports.meterReading = async (req, res, next) => {
  if (req.files) {
    const { GCS_ANH_NUOC, GCS_ANH_DIEN } = req.files || {};

    const img_nuoc = GCS_ANH_NUOC?.[0]?.path;
    const img_dien = GCS_ANH_DIEN?.[0]?.path;

    if (img_nuoc) {
      const result_nuoc = await cloudinary.uploader.upload(img_nuoc);
      req.body.GCS_ANH_NUOC = result_nuoc.url;
    }

    if (img_dien) {
      const result_dien = await cloudinary.uploader.upload(img_dien);
      req.body.GCS_ANH_DIEN = result_dien.url;
    }
  }

  next();
};
