const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
  {
    HD_TEN: { type: String, required: true },
    HD_SL: { type: String, required: true },
    HD_DONGIA: { type: Number, required: true },
  },
  { _id: false },
);

const hoaDonSchema = new mongoose.Schema({
  HD_ID: { type: String, required: true, unique: true },
  CHI_TIET: [itemSchema],
});

const HOA_DON = mongoose.model("HOA_DON", hoaDonSchema, "HOA_DON");
module.exports = HOA_DON;
