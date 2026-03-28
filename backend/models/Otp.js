import mongoose from "mongoose";

const otpSchema = new mongoose.Schema({
  email: String,
  code: String, // keep naming consistent with your controller
  expiresAt: Date
});

const Otp = mongoose.model("Otp", otpSchema);

export default Otp;