const homeRouter = require("./home.router");
const authRouter = require("./auth.router");
const rentalRouter = require("./rental.router");
const userRouter = require("./user.router");
const middleware = require("../../middleware/auth.middleware");
const roomRouter = require("./room.router");
const billRouter = require("./bill.router");
const sepayRouter = require("./sepay.router");
const aboutRouter = require("./about.router");

module.exports = (app) => {
  app.use("/", middleware.authClient, homeRouter);
  app.use("/auth", authRouter);
  app.use("/rental", middleware.authClientPrivate, rentalRouter);
  app.use("/user", middleware.authClientPrivate, userRouter);
  app.use("/bill", middleware.authClientPrivate, billRouter);
  app.use("/about", aboutRouter);
  app.use("/sepay", sepayRouter);
  app.use("/room", roomRouter);
};
