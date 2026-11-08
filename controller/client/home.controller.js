const PHONG = require("../../models/PHONG.model");

module.exports.index = async (req, res) => {
  try {
    const phong = await PHONG.SELECT_FEATURED();
    res.render("client/page/home/index", {
      pageTitle: "Trang chủ",
      phong: phong,
    });
  } catch (error) {
    req.flash("error", "Không thể truy cập");
    res.redirect("/");
  }
};
