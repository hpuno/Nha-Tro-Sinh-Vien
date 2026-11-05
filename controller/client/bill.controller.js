const HOA_DON = require("../../models/HOA_DON.model");
const CHI_TIET_HOA_DON = require("../../models/CHI_TIET_HOA_DON.model");
const filterHelper = require("../../helper/filterStatus.helper");
const sepay = require("../../config/sepay");

module.exports.index = async (req, res) => {
  try {
    const id = res.locals.khach_thue.KT_ID;
    const find = {};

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

    pagination.count = await HOA_DON.COUNT_RENTAL(id, find);
    pagination.page = Math.ceil(
      pagination.count[0]["COUNT(*)"] / pagination.limit,
    );

    if (req.query.page) {
      pagination.current = parseInt(req.query.page);
      pagination.offset = (pagination.current - 1) * pagination.limit;
    }

    const hoa_don = await HOA_DON.SELECT_TENANT(id, find, pagination);

    res.render("client/page/bill/index", {
      pageTitle: "Hóa đơn",
      hoa_don: hoa_don,
      pagination: pagination,
      filterMounthYear: filterMounthYear,
    });
  } catch (error) {
    console.log(error);
    req.flash("error", "Truy cập thất bại");
    res.redirect("/");
  }
};

module.exports.payment = async (req, res) => {
  try {
    const id = req.params.id;
    const [hoa_don] = await HOA_DON.SELECT_PAYMENT(id);
    const cthd = await CHI_TIET_HOA_DON.findOne({ HD_ID: id });

    const checkoutURL = sepay.checkout.initCheckoutUrl();

    const checkoutFormfields = sepay.checkout.initOneTimePaymentFields({
      operation: "PURCHASE",
      payment_method: "BANK_TRANSFER",
      order_invoice_number: hoa_don.HD_ID,
      order_amount: Number(hoa_don.HD_TONGTIEN),
      currency: "VND",
      order_description: `Thanh toan tien nha ${hoa_don.THANGNAM}`,

      success_url: "https://judge-overplay-expiring.ngrok-free.dev/bill",
      error_url: "https://judge-overplay-expiring.ngrok-free.dev/bill",
      cancel_url: "https://judge-overplay-expiring.ngrok-free.dev/bill",
    });

    res.render("client/page/bill/payment", {
      pageTitle: "Thanh toán hóa đơn",
      hoa_don: hoa_don,
      cthd: cthd,
      checkoutURL: checkoutURL,
      checkoutFormfields: checkoutFormfields,
    });
  } catch (error) {
    console.log(error);
    req.flash("error", "Truy cập thất bại");
    res.redirect("/bill");
  }
};
