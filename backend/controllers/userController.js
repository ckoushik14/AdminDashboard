import User from "../models/User.js";
import bcrypt from "bcryptjs";
import sendMail from "../utils/sendEmail.js";

// helper (common response)
const sendResponse = (res, status, success, msg, data = null) => {
  res.status(status).json({ success, msg, data });
};

// ================= GET USERS =================
export const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");

    return sendResponse(res, 200, true, "Users fetched", {
      count: users.length,
      users
    });

  } catch (err) {
    console.error("Get users error:", err);
    return sendResponse(res, 500, false, "Server error");
  }
};

// ================= CREATE USER =================
export const createUser = async (req, res) => {
  try {
    // admin check (extra safety)
    if (req.user.role !== "admin") {
      return sendResponse(res, 403, false, "Only admin allowed");
    }

    const { name, email, role } = req.body;

    if (!name || !email || !role) {
      return sendResponse(res, 400, false, "Missing fields");
    }

    const exist = await User.findOne({ email });
    if (exist) {
      return sendResponse(res, 409, false, "User already exists");
    }

    // generate password
    const plainPassword = Math.random().toString(36).slice(-8);
    const hash = await bcrypt.hash(plainPassword, 10);

    await User.create({
      name,
      email,
      password: hash,
      role,
      isVerified: true
    });

    // send email
    await sendMail(
      email,
      `Account Created

Email: ${email}
Password: ${plainPassword}
Role: ${role}

Please login and change password.`
    );

    return sendResponse(res, 201, true, "User created & email sent");

  } catch (err) {
    console.error("Create user error:", err);
    return sendResponse(res, 500, false, "Server error");
  }
};

// ================= CHANGE PASSWORD =================
export const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      return sendResponse(res, 400, false, "Both old and new passwords are required");
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return sendResponse(res, 404, false, "User not found");
    }

    const match = await bcrypt.compare(oldPassword, user.password);
    if (!match) {
      return sendResponse(res, 401, false, "Incorrect old password");
    }

    const hash = await bcrypt.hash(newPassword, 10);
    user.password = hash;
    await user.save();

    return sendResponse(res, 200, true, "Password successfully updated");
  } catch (err) {
    console.error("Change password error:", err);
    return sendResponse(res, 500, false, "Server error");
  }
};

// ================= UPDATE USER =================
export const updateUser = async (req, res) => {
  try {
    const updates = req.body;

    // prevent password update directly
    if (updates.password) {
      delete updates.password;
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return sendResponse(res, 404, false, "User not found");
    }

    return sendResponse(res, 200, true, "User updated", user);

  } catch (err) {
    console.error("Update user error:", err);
    return sendResponse(res, 500, false, "Server error");
  }
};

// ================= DELETE USER =================
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return sendResponse(res, 404, false, "User not found");
    }

    return sendResponse(res, 200, true, "User deleted");

  } catch (err) {
    console.error("Delete user error:", err);
    return sendResponse(res, 500, false, "Server error");
  }
};