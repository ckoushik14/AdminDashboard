import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },

  description: String,

  totalAmount: {
    type: Number,
    default: 0
  },

  placedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },

  status: {
    type: String,
    enum: ["pending", "completed", "cancelled"],
    default: "pending"
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model("Order", orderSchema);