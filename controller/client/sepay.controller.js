const HOA_DON = require("../../models/HOA_DON.model");

module.exports.webhook = async (req, res) => {
  try {
    const body = req.body;

    // Kiểm tra thông báo thanh toán thành công
    if (
      body.notification_type !== "ORDER_PAID" ||
      body.order?.order_status !== "CAPTURED" ||
      body.transaction?.transaction_status !== "APPROVED"
    ) {
      return res.status(200).json({ success: true });
    }

    const id = body.order.order_invoice_number;

    await HOA_DON.UPDATE_STATUS(id);

    return res.status(200).json({
      success: true,
      message: "Payment updated",
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Webhook processing failed",
    });
  }
};
