const THUE_PHONG = require("../../models/THUE_PHONG.model");
const roleHelper = require("../../helper/getRoleUser.helper");
const filterStatusHelper = require("../../helper/filterStatus.helper");
const SDDV = require("../../models/SDDV.model");

module.exports.index = async (req, res) => {
  try {
    let find = {};

    if (req.query.search) find.search = req.query.search;

    const filterRental = filterStatusHelper.filterRental();
    if (req.query.status) {
      find.status = req.query.status;
      filterRental.forEach((item) => {
        if (item.value == req.query.status) {
          filterRental[0].selected = false;
          item.selected = true;
        }
      });
    }

    const pagination = {
      limit: 4,
      current: 1,
      offset: 0,
    };

    const role = roleHelper.getRole(res.locals);

    pagination.count = await THUE_PHONG.COUNT(find, role);
    pagination.page = Math.ceil(
      pagination.count[0]["COUNT(*)"] / pagination.limit,
    );

    if (req.query.page) {
      pagination.current = parseInt(req.query.page);
      pagination.offset = (pagination.current - 1) * pagination.limit;
    }

    const thue_phong = await THUE_PHONG.SELECT(find, pagination, role);

    res.render("admin/page/rental/index", {
      pageTitle: "Quản lý thuê phòng",
      search: req.query.search,
      pagination: pagination,
      thue_phong: thue_phong,
      filterRental: filterRental,
    });
  } catch (error) {
    req.flash("error", "Truy cập thất bại");
    res.redirect("/admin/rental");
  }
};

module.exports.changeStatus = async (req, res) => {
  try {
    const { status, id } = req.params;
    if (status == "confirm") {
      const NV_ID = res.locals.user.NV_ID;
      await THUE_PHONG.CHANGE_STATUS(id, "active", NV_ID);
    } else return;

    req.flash("success", "Cập nhật thành công");
    res.redirect("/admin/rental");
  } catch (error) {
    console.log(error);
    req.flash("error", "Cập nhật thất bại");
    res.redirect("/admin/rental");
  }
};

module.exports.delete = async (req, res) => {
  try {
    const id = req.params.id;

    const sddv = await SDDV.findById("TP_ID", id);
    if (sddv.length > 0) {
      req.flash("error", "Không thể xóa, vì đã đăng ký sử dụng dịch vụ");
      res.redirect(req.get("Referer"));
      return;
    }
    await THUE_PHONG.DELETE(id);

    req.flash("sucess", "Xóa thành công");
    res.redirect("/admin/rental");
  } catch (error) {
    req.flash("error", "Xóa thất bại");
    res.redirect("/admin/rental");
  }
};

module.exports.detail = async (req, res) => {
  try {
    const id = req.params.id;
    const [thue_phong] = await THUE_PHONG.SELECT_DETAIL(id);

    console.log(thue_phong);
    res.render("admin/page/rental/detail", {
      pageTitle: "Thông tin chi tiết",
      thue_phong: thue_phong,
    });
  } catch (error) {
    req.flash("error", "Truy cập thất bại");
    res.redirect("/admin/rental");
  }
};
