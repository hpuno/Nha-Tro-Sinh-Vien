const THUE_PHONG = require("../../models/THUE_PHONG.model");
const roleHelper = require("../../helper/getRoleUser.helper");
const filterStatusHelper = require("../../helper/filterStatus.helper");
const SDDV = require("../../models/SDDV.model");
const NHA_TRO = require("../../models/NHA_TRO.model");
const PHONG = require("../../models/PHONG.model");
const KHACH_THUE = require("../../models/KHACH_THUE.model");
const dayjs = require("dayjs");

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
      await THUE_PHONG.CHANGE_STATUS_NV(id, "active", NV_ID);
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

module.exports.edit = async (req, res) => {
  try {
    const TP_ID = req.params.id;

    let phong = [];
    let housing = [];
    let room = [];
    let idRoom = "";
    let idHousing = "";

    const [thue_phong] = await THUE_PHONG.findByID("TP_ID", TP_ID);

    const idUser = thue_phong.KT_ID;

    if (req.query.idHousing) {
      idHousing = req.query.idHousing;
      housing = await NHA_TRO.SELECT_ONE(idHousing);
      phong = await PHONG.SELECT_RENTAL(idHousing);
    }

    if (req.query.idRoom) {
      idRoom = req.query.idRoom;
      room = await PHONG.findByID(idRoom);
    }

    const role = roleHelper.getRole(res.locals);

    const nha_tro = await NHA_TRO.SELECT_RENTAL(role);

    const [khach_thue] = await KHACH_THUE.findByID(idUser);

    ///
    res.render("admin/page/rental/edit", {
      pageTitle: "Chỉnh sửa thuê phòng",
      nha_tro: nha_tro,
      idRoom: idRoom,
      idHousing: idHousing,
      khach_thue: khach_thue,
      phong: phong,
      room: room[0],
      housing: housing[0],
      thue_phong: thue_phong,
    });
  } catch (error) {
    console.log(error);
    req.flash("error", "Truy cập thất bại");
    res.redirect("/admin/dashboard");
  }
};

module.exports.editPatch = async (req, res) => {
  try {
    const id = req.params.id;

    await THUE_PHONG.UPDATE(id, req.body);

    req.flash("success", "Cập nhật thành công");
    res.redirect("/admin/rental");
  } catch (error) {
    console.log(error);
    req.flash("error", "Cập nhật thất bại");
    res.redirect("/admin/rental");
  }
};
