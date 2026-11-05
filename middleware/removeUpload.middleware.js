const fs = require("fs");

module.exports.removeImage = (req, res, next) => {
  if (req.file) {
    fs.unlink(req.file.path, (err) => {
      if (err) console.log(err);
    });
  }
  next();
};

module.exports.removeImages = (req, res, next) => {
  if (req.files) {
    for (const field in req.files) {
      req.files[field].forEach((file) => {
        fs.unlink(file.path, (err) => {
          if (err) console.log(err);
        });
      });
    }
  }

  if (req.file) {
    fs.unlink(req.file.path, (err) => {
      if (err) console.log(err);
    });
  }

  next();
};
