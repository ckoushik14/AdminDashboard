import User from "../models/User.js";
import Otp from "../models/Otp.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import sendMail from "../utils/sendEmail.js";

// ================= HELPERS =================
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
};

const sendResponse = (res, status, success, msg, data = null) => {
  res.status(status).json({ success, msg, data });
};

// ================= REGISTER =================
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return sendResponse(res, 400, false, "All fields required");
    }

    const exist = await User.findOne({ email });
    if (exist) {
      return sendResponse(res, 409, false, "User already exists");
    }

    const hash = await bcrypt.hash(password, 10);

    await User.create({ name, email, password: hash });

    const code = Math.floor(100000 + Math.random() * 900000).toString();

    await Otp.create({
      email,
      code,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000)
    });

    await sendMail(email, `Your OTP is ${code}`);

    return sendResponse(res, 201, true, "OTP sent to email");

  } catch (err) {
    console.error("Register error:", err);
    return sendResponse(res, 500, false, "Server error");
  }
};

// ================= VERIFY OTP =================
export const verifyOtp = async (req, res) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return sendResponse(res, 400, false, "Email and OTP required");
    }

    const record = await Otp.findOne({ email, code });

    if (!record) {
      return sendResponse(res, 400, false, "Invalid OTP");
    }

    if (record.expiresAt < new Date()) {
      return sendResponse(res, 400, false, "OTP expired");
    }

    await User.updateOne({ email }, { isVerified: true });
    await Otp.deleteMany({ email });

    return sendResponse(res, 200, true, "Verified successfully");

  } catch (err) {
    console.error("OTP error:", err);
    return sendResponse(res, 500, false, "Server error");
  }
};

// ================= LOGIN =================
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendResponse(res, 400, false, "Email & password required");
    }

    const user = await User.findOne({ email });

    if (!user) {
      return sendResponse(res, 404, false, "User not found");
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return sendResponse(res, 401, false, "Invalid credentials");
    }

    if (!user.isVerified) {
      return sendResponse(res, 403, false, "Verify OTP first");
    }

    if (user.mfaEnabled) {
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      await Otp.create({
        email,
        code,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000)
      });
      await sendMail(email, `Your MFA Login OTP is ${code}`);
      return sendResponse(res, 200, true, "MFA OTP sent to email", { mfaRequired: true });
    }

    const token = generateToken(user);

    return sendResponse(res, 200, true, "Login successful", {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (err) {
    console.error("Login error:", err);
    return sendResponse(res, 500, false, "Server error");
  }
};

// ================= VERIFY MFA LOGIN =================
export const verifyMfa = async (req, res) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return sendResponse(res, 400, false, "Email and OTP required");
    }

    const record = await Otp.findOne({ email, code });

    if (!record || record.expiresAt < new Date()) {
      return sendResponse(res, 400, false, "Invalid or expired OTP");
    }

    await Otp.deleteMany({ email });

    const user = await User.findOne({ email });
    if (!user) return sendResponse(res, 404, false, "User not found");

    const token = generateToken(user);

    return sendResponse(res, 200, true, "MFA verification successful", {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (err) {
    console.error("MFA error:", err);
    return sendResponse(res, 500, false, "Server error");
  }
};

// ================= GET CURRENT USER (ME) =================
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return sendResponse(res, 404, false, "User not found");

    return sendResponse(res, 200, true, "User profile fetched", {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (err) {
    console.error("Me error:", err);
    return sendResponse(res, 500, false, "Server error");
  }
};
