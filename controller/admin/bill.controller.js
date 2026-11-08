const roleHelper = require("../../helper/getRoleUser.helper");
const filterHelper = require("../../helper/filterStatus.helper");
const HOA_DON = require("../../models/HOA_DON.model");
const THUE_PHONG = require("../../models/THUE_PHONG.model");
const SDDV = require("../../models/SDDV.model");
const GHI_CHI_SO = require("../../models/GHI_CHI_SO.model");
const CHI_TIET_HOA_DON = require("../../models/CHI_TIET_HOA_DON.model");
const dayjs = require("dayjs");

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
      limit: 4,
      current: 1,
      offset: 0,
    };

    pagination.count = await HOA_DON.COUNT(find, role);
    pagination.page = Math.ceil(
      pagination.count[0]["COUNT(*)"] / pagination.limit,
    );

    if (req.query.page) {
      pagination.current = parseInt(req.query.page);
      pagination.offset = (pagination.current - 1) * pagination.limit;
    }

    const hoa_don = await HOA_DON.SELECT(find, pagination, role);

    res.render("admin/page/bill/index", {
      pageTitle: "Quản lý hóa đơn",
      search: req.query.search,
      pagination: pagination,
      hoa_don: hoa_don,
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
    let TP_ID = req.query.TP_ID || req.query.idRoom || "";
    let danh_sach_hoa_don = [];
    const THANGNAM = req.query.THANGNAM || dayjs().format("MM/YYYY");
    const filterMounthYear = filterHelper.filterMounthYear();
    filterMounthYear.forEach((item) => {
      item.selected = item.value === THANGNAM;
    });

    const role = roleHelper.getRole(res.locals);
    const thue_phong = await THUE_PHONG.SELECT_ACTIVE(role);

    if (TP_ID) {
      const [month, year] = THANGNAM.split("/");
      const thang_nam_truoc = dayjs(`${year}-${month}-01`)
        .subtract(1, "month")
        .format("MM/YYYY");
      const [hoa_don] = await THUE_PHONG.findByID("TP_ID", TP_ID);

      danh_sach_hoa_don.push({
        HD_TEN: "Tiền phòng",
        HD_SL: "1 tháng",
        HD_DONGIA: hoa_don.TP_GIA,
      });

      const sddv = await SDDV.Bill(TP_ID, THANGNAM);
      sddv.forEach((item) => {
        danh_sach_hoa_don.push({
          HD_TEN: item.DV_TEN,
          HD_SL: "1 tháng",
          HD_DONGIA: item.DV_GIA,
        });
      });

      const [cs_hien_tai] = await GHI_CHI_SO.Bill(TP_ID, THANGNAM);
      const [cs_thang_truoc] = await GHI_CHI_SO.Bill(TP_ID, thang_nam_truoc);

      if (!cs_hien_tai || !cs_thang_truoc) {
        req.flash(
          "error",
          `Vui lòng kiểm tra chỉ số điện nước kỳ ${THANGNAM} và kỳ ${thang_nam_truoc}`,
        );
        danh_sach_hoa_don = [];
      } else {
        danh_sach_hoa_don.push({
          HD_TEN: "Tiền điện",
          HD_SL: `${cs_hien_tai.GCS_DIEN - cs_thang_truoc.GCS_DIEN} số điện`,
          HD_DONGIA: Math.round(
            hoa_don.TP_GIADIEN *
              (cs_hien_tai.GCS_DIEN - cs_thang_truoc.GCS_DIEN),
          ),
        });

        danh_sach_hoa_don.push({
          HD_TEN: "Tiền nước",
          HD_SL: `${cs_hien_tai.GCS_NUOC - cs_thang_truoc.GCS_NUOC} khối nước`,
          HD_DONGIA: Math.round(
            hoa_don.TP_GIANUOC *
              (cs_hien_tai.GCS_NUOC - cs_thang_truoc.GCS_NUOC),
          ),
        });

        danh_sach_hoa_don.push({
          HD_TEN: "Tiền rác",
          HD_SL: "1 tháng",
          HD_DONGIA: hoa_don.TP_GIARAC,
        });
      }
    }

    const totalPrice = danh_sach_hoa_don.reduce(
      (sum, item) => sum + item.HD_DONGIA,
      0,
    );

    res.render("admin/page/bill/create", {
      pageTitle: "Lập hóa đơn",
      thue_phong,
      TP_ID,
      THANGNAM,
      danh_sach_hoa_don,
      totalPrice,
      filterMounthYear,
    });
  } catch (error) {
    console.log(error);
    req.flash("error", "Truy cập thất bại");
    res.redirect("/admin/dashboard");
  }
};

module.exports.createPost = async (req, res) => {
  try {
    let { danh_sach_hoa_don } = req.body;

    req.body.HD_NGAYLAP = dayjs().format("YYYY-MM-DD");

    danh_sach_hoa_don = JSON.parse(danh_sach_hoa_don);

    req.body.NV_ID = res.locals.user.NV_ID;

    const HD_ID = await HOA_DON.INSERT(req.body);

    const chi_tiet_hoa_don = new CHI_TIET_HOA_DON({
      HD_ID: HD_ID,
      CHI_TIET: danh_sach_hoa_don,
    });

    await chi_tiet_hoa_don.save();

    await SDDV.UPDATE_STATUS(req.body.TP_ID, req.body.THANGNAM);

    req.flash("success", "Lập hóa đơn thành công");
    res.redirect("/admin/bill");
  } catch (error) {
    console.log(error);
    req.flash("error", "Lập hóa đơn thất bại");
    res.redirect("/admin/bill");
  }
};

module.exports.delete = async (req, res) => {
  try {
    const id = req.params.id;

    await HOA_DON.DELETE("HD_ID", id);

    await CHI_TIET_HOA_DON.deleteOne({ HD_ID: id });

    req.flash("success", "Xóa thành công");
    res.redirect("/admin/bill");
  } catch (error) {
    console.log(error);
    req.flash("error", "Xóa thất bại");
    res.redirect("/admin/bill");
  }
};

module.exports.detail = async (req, res) => {
  try {
    const id = req.params.id;

    const [hoa_don] = await HOA_DON.finById("HD_ID", id);
    const cthd = await CHI_TIET_HOA_DON.findOne({ HD_ID: id });

    res.render("admin/page/bill/detail", {
      pageTitle: "Chi tiết hóa đơn",
      cthd: cthd,
      hoa_don: hoa_don,
    });
  } catch (error) {
    req.flash("error", "Truy cập thất bại");
    res.redirect("/admin/bill");
  }
};

module.exports.changePaid = async (req, res) => {
  try {
    const id = req.params.id;
    await HOA_DON.CHANGE_PAID(id);

    req.flash("success", "Cập nhật thành công");
    res.redirect("/admin/bill");
  } catch (error) {
    console.log(error);
    req.flash("error", "Cập nhật thất bại");
    res.redirect("/admin/bill");
  }
};
