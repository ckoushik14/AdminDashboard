import Order from "../models/Order.js";

// helper
const sendResponse = (res, status, success, msg, data = null) => {
  res.status(status).json({ success, msg, data });
};

// ================= CREATE ORDER =================
export const createOrder = async (req, res) => {
  try {
    const { title, description, totalAmount } = req.body;

    if (!title) {
      return sendResponse(res, 400, false, "Title required");
    }

    const order = await Order.create({
      title,
      description,
      totalAmount: totalAmount || 0,
      placedBy: req.user.id
    });

    return sendResponse(res, 201, true, "Order placed", order);

  } catch (err) {
    console.error(err);
    return sendResponse(res, 500, false, "Server error");
  }
};

// ================= GET ORDERS =================
export const getOrders = async (req, res) => {
  try {
    let orders;

    // role-based filtering
    if (req.user.role === "admin") {
      orders = await Order.find().populate("placedBy", "name email");
    } else {
      orders = await Order.find({ placedBy: req.user.id });
    }

    return sendResponse(res, 200, true, "Orders fetched", {
      count: orders.length,
      orders
    });

  } catch (err) {
    console.error(err);
    return sendResponse(res, 500, false, "Server error");
  }
};

// ================= UPDATE ORDER STATUS =================
export const updateOrder = async (req, res) => {
  try {
    // only manager/admin
    if (req.user.role !== "manager" && req.user.role !== "admin") {
      return sendResponse(res, 403, false, "Not allowed");
    }

    const { status } = req.body;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!order) {
      return sendResponse(res, 404, false, "Order not found");
    }

    return sendResponse(res, 200, true, "Order updated", order);

  } catch (err) {
    console.error(err);
    return sendResponse(res, 500, false, "Server error");
  }
};

// ================= DELETE ORDER =================
export const deleteOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);

    if (!order) {
      return sendResponse(res, 404, false, "Order not found");
    }

    return sendResponse(res, 200, true, "Order deleted");

  } catch (err) {
    return sendResponse(res, 500, false, "Server error");
  }
};