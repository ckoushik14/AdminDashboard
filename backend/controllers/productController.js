import Product from "../models/Product.js";

// helper
const sendResponse = (res, status, success, msg, data = null) => {
  res.status(status).json({ success, msg, data });
};

// ================= CREATE PRODUCT =================
export const createProduct = async (req, res) => {
  try {
    // role check
    if (req.user.role !== "manager" && req.user.role !== "admin") {
      return sendResponse(res, 403, false, "Only manager/admin allowed");
    }

    const { name, price, description, stock, category } = req.body;

    if (!name || !price) {
      return sendResponse(res, 400, false, "Name and price required");
    }

    const product = await Product.create({
      name,
      price,
      description,
      stock,
      category,
      createdBy: req.user.id
    });

    return sendResponse(res, 201, true, "Product created", product);

  } catch (err) {
    console.error("Create product error:", err);
    return sendResponse(res, 500, false, "Server error");
  }
};

// ================= GET ALL PRODUCTS =================
export const getProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .populate("createdBy", "name email");

    return sendResponse(res, 200, true, "Products fetched", {
      count: products.length,
      products
    });

  } catch (err) {
    console.error("Get products error:", err);
    return sendResponse(res, 500, false, "Server error");
  }
};

// ================= GET SINGLE PRODUCT =================
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("createdBy", "name email");

    if (!product) {
      return sendResponse(res, 404, false, "Product not found");
    }

    return sendResponse(res, 200, true, "Product fetched", product);

  } catch (err) {
    console.error("Get product error:", err);
    return sendResponse(res, 500, false, "Server error");
  }
};

// ================= UPDATE PRODUCT =================
export const updateProduct = async (req, res) => {
  try {
    const updates = req.body;

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!product) {
      return sendResponse(res, 404, false, "Product not found");
    }

    return sendResponse(res, 200, true, "Product updated", product);

  } catch (err) {
    console.error("Update product error:", err);
    return sendResponse(res, 500, false, "Server error");
  }
};

// ================= DELETE PRODUCT =================
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return sendResponse(res, 404, false, "Product not found");
    }

    return sendResponse(res, 200, true, "Product deleted");

  } catch (err) {
    console.error("Delete product error:", err);
    return sendResponse(res, 500, false, "Server error");
  }
};