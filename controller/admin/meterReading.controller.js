const roleHelper = require("../../helper/getRoleUser.helper");
const THUE_PHONG = require("../../models/THUE_PHONG.model");
const GHI_CHI_SO = require("../../models/GHI_CHI_SO.model");
const filterHelper = require("../../helper/filterStatus.helper");

module.exports.index = async (req, res) => {
  try {
    let find = {};

    const role = roleHelper.getRole(res.locals);

    if (req.query.search) find.search = req.query.search;

    const filterMounthYear = filterHelper.filterMounthYear();
    if (req.query.status) {
      find.status = req.query.status;
      filterMounthYear.forEach((item) => {
        if (item.value == req.query.status) {
          filterMounthYear[0].selected = false;
          item.selected = true;
        }
      });
    }

    const pagination = {
      limit: 5,
      current: 1,
      offset: 0,
    };

    pagination.count = await GHI_CHI_SO.COUNT(find, role);
    pagination.page = Math.ceil(
      pagination.count[0]["COUNT(*)"] / pagination.limit,
    );

    if (req.query.page) {
      pagination.current = parseInt(req.query.page);
      pagination.offset = (pagination.current - 1) * pagination.limit;
    }

    const ghi_chi_so = await GHI_CHI_SO.SELECT(find, pagination, role);

    res.render("admin/page/meter-reading/index", {
      pageTitle: "Ghi chỉ số",
      ghi_chi_so: ghi_chi_so,
      search: req.query.search,
      pagination,
      filterMounthYear: filterMounthYear,
    });
  } catch (error) {
    console.log(error);
    req.flash("error", "Truy cập thất bại");
    res.redirect("/admin/dashboard");
  }
};
module.exports.create = async (req, res) => {
  try {
    const role = roleHelper.getRole(res.locals);
    const thue_phong = await THUE_PHONG.SELECT_ACTIVE(role);

    const filterMounthYear = filterHelper.filterMounthYear();
    const THANGNAM = require("dayjs")().format("MM/YYYY");

    filterMounthYear.forEach((item) => {
      item.selected = item.value === THANGNAM;
    });

    res.render("admin/page/meter-reading/create", {
      pageTitle: "Ghi chỉ số điện nước",
      thue_phong: thue_phong,
      filterMounthYear: filterMounthYear,
    });
  } catch (error) {
    console.log(error);
    req.flash("error", "Truy cập thất bại");
    res.redirect("/admin/meter-reading");
  }
};
module.exports.createPost = async (req, res) => {
  try {
    req.body.NV_ID = res.locals.user.NV_ID;

    await GHI_CHI_SO.INSERT(req.body);

    req.flash("success", "Thêm mới thành công");
    res.redirect(req.get("Referer"));
  } catch (error) {
    console.log(error);
    req.flash("error", "Thêm mới thất bại");
    res.redirect("/admin/meter-reading");
  }
};

module.exports.detail = async (req, res) => {
  try {
    const { TP_ID, THANGNAM } = req.params;

    const [ghi_chi_so] = await GHI_CHI_SO.SELECT_DETAIL(TP_ID, THANGNAM);

    res.render("admin/page/meter-reading/detail", {
      pageTitle: "Thông tin chi tiết",
      ghi_chi_so: ghi_chi_so,
    });
  } catch (error) {
    console.log(error);
    req.flash("error", "Truy cập thất bại");
    res.redirect("/admin/meter-reading");
  }
};

module.exports.edit = async (req, res) => {
  try {
    const { TP_ID, THANGNAM } = req.params;

    const [ghi_chi_so] = await GHI_CHI_SO.SELECT_DETAIL(TP_ID, THANGNAM);

    const filterMounthYear = filterHelper.filterMounthYear();
    filterMounthYear.forEach((item) => {
      item.selected = item.value === ghi_chi_so.THANGNAM;
    });

    res.render("admin/page/meter-reading/edit", {
      pageTitle: "Chỉnh sửa thông tin",
      ghi_chi_so: ghi_chi_so,
      filterMounthYear: filterMounthYear,
    });
  } catch (error) {
    req.flash("error", "Truy cập thất bại");
    res.redirect("/admin/meter-reading");
  }
};

module.exports.editPatch = async (req, res) => {
  try {
    const { TP_ID, THANGNAM } = req.params;

    const [ghi_chi_so] = await GHI_CHI_SO.findById(TP_ID, THANGNAM);

    if (!req.body.GCS_ANH_DIEN) req.body.GCS_ANH_DIEN = ghi_chi_so.GCS_ANH_DIEN;
    if (!req.body.GCS_ANH_NUOC) req.body.GCS_ANH_NUOC = ghi_chi_so.GCS_ANH_NUOC;

    req.body.NV_ID = res.locals.user.NV_ID;

    await GHI_CHI_SO.UPDATE(req.body, TP_ID, THANGNAM);

    req.flash("success", "Cập nhật thành công");
    res.redirect("/admin/meter-reading");
  } catch (error) {
    console.log(error);
    req.flash("error", "Cập nhật thất bại");
    res.redirect("/admin/meter-reading");
  }
};

module.exports.delete = async (req, res) => {
  try {
    const { TP_ID, THANGNAM } = req.params;

    await GHI_CHI_SO.DELETE(TP_ID, THANGNAM);

    req.flash("success", "Xóa thành công");
    res.redirect("/admin/meter-reading");
  } catch (error) {
    console.log(error);
    req.flash("error", "Xóa thất bại");
    res.redirect("/admin/meter-reading");
  }
};
