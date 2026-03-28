import User from "../models/User.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";

// helper
const sendResponse = (res, status, success, msg, data = null) => {
  res.status(status).json({ success, msg, data });
};

// ================= DASHBOARD STATS =================
export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalProducts,
      totalOrders,
      completedOrders,
      pendingOrders
    ] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments(),
      Order.countDocuments(),
      Order.countDocuments({ status: "completed" }),
      Order.countDocuments({ status: "pending" })
    ]);

    return sendResponse(res, 200, true, "Dashboard stats", {
      totalUsers,
      totalProducts,
      totalOrders,
      completedOrders,
      pendingOrders
    });

  } catch (err) {
    console.error(err);
    return sendResponse(res, 500, false, "Analytics error");
  }
};

export const ordersByStatus = async (req, res) => {
  try {
    const data = await Order.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 }
        }
      }
    ]);

    return sendResponse(res, 200, true, "Orders by status", data);

  } catch (err) {
    return sendResponse(res, 500, false, "Error");
  }
};

export const ordersPerUser = async (req, res) => {
  try {
    const data = await Order.aggregate([
      {
        $group: {
          _id: "$placedBy",
          totalOrders: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user"
        }
      },
      { $unwind: "$user" },
      {
        $project: {
          _id: 0,
          name: "$user.name",
          email: "$user.email",
          totalOrders: 1
        }
      },
      {
        $sort: { totalOrders: -1 }
      }
    ]);

    return sendResponse(res, 200, true, "Orders per user", data);

  } catch (err) {
    return sendResponse(res, 500, false, "Error");
  }
};
export const ordersLast7Days = async (req, res) => {
  try {
    const data = await Order.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    return sendResponse(res, 200, true, "Orders last 7 days", data);

  } catch (err) {
    return sendResponse(res, 500, false, "Error");
  }
};

export const getUsersByRole = async (req, res) => {
  try {
    const data = await User.aggregate([
      {
        $group: {
          _id: "$role",
          count: { $sum: 1 }
        }
      }
    ]);

    return sendResponse(res, 200, true, "Users by role", data);

  } catch (err) {
    return sendResponse(res, 500, false, "Error");
  }
};