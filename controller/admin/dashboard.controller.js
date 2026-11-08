const filterHelper = require("../../helper/filterStatus.helper");
const roleHelper = require("../../helper/getRoleUser.helper");
const THUE_PHONG = require("../../models/THUE_PHONG.model");
const PHONG = require("../../models/PHONG.model");
const HOA_DON = require("../../models/HOA_DON.model");
const KHACH_THUE = require("../../models/KHACH_THUE.model");

module.exports.index = async (req, res) => {
  try {
    const filterMouthYear = filterHelper.filterMounthYear();
    const role = roleHelper.getRole(res.locals);

    const [count_phong] = await PHONG.DB_COUNT_ROOM(role);
    const [count_rental] = await PHONG.DB_COUNT_RENTAL(role);

    const [count_khach_thue] = await KHACH_THUE.DB_COUNT_TENANT(role);

    const [count_bill] = await HOA_DON.DB_COUNT_Bill(role);
    const [avg_bill] = await HOA_DON.DB_AGV_Bill(role);
    const [unpaid_bill] = await HOA_DON.DB_UNPAID_Bill(role);

    const [confirm_rental] = await THUE_PHONG.DB_CONFRIM_RENTAL(role);

    const revenue_month = await HOA_DON.DB_REVENUE_6_MONTH(role);

    const revenueChart = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(
        new Date().getFullYear(),
        new Date().getMonth() - 5 + index,
        1,
      );

      const monthYear = `${String(date.getMonth() + 1).padStart(2, "0")}/${date.getFullYear()}`;

      const revenue = revenue_month.find((item) => item.THANGNAM === monthYear);

      return {
        label: `T${date.getMonth() + 1}`,
        amount: Number(revenue?.DOANH_THU || 0),
      };
    });

    const maxRevenue = Math.max(...revenueChart.map((item) => item.amount), 1);

    revenueChart.forEach((item) => {
      item.height =
        item.amount > 0
          ? Math.max(2, Math.round((item.amount / maxRevenue) * 100))
          : 2;
    });

    console.log(revenueChart);
    res.render("admin/page/dashboard/index", {
      pageTitle: "Trang Dashboard",
      filterMouthYear: filterMouthYear,
      count_phong: count_phong,
      count_rental: count_rental,
      count_khach_thue: count_khach_thue,
      count_bill: count_bill,
      avg_bill: avg_bill,
      unpaid_bill: unpaid_bill,
      confirm_rental: confirm_rental,
      revenueChart: revenueChart,
    });
  } catch (error) {
    console.log(error);
    req.flash("error", "Truy cập thất bại");
    res.redirect("/");
  }
};
