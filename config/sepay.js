const { SePayPgClient } = require("sepay-pg-node");

const sepay = new SePayPgClient({
  env: process.env.SEPAY_ENV,
  merchant_id: process.env.SEPAY_MERCHANT_ID,
  secret_key: process.env.SEPAY_SECRET_KEY,
});

module.exports = sepay;
