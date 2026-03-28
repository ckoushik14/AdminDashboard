import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "./models/User.js";

import Product from "./models/Product.js";

dotenv.config();

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB...");

    // 1. Seed Admin
    const adminEmail = "admin@gmail.com";
    const adminExists = await User.findOne({ email: adminEmail });
    
    let adminId;
    if (!adminExists) {
      const hash = await bcrypt.hash("admin123", 10);
      const admin = await User.create({
        name: "Admin",
        email: adminEmail,
        password: hash,
        role: "admin",
        isVerified: true
      });
      adminId = admin._id;
      console.log("✅ Admin account provisioned (admin@gmail.com / admin123)");
    } else {
      adminId = adminExists._id;
      console.log("ℹ️ Admin account already exists.");
    }

    // 2. Seed Demo Products
    const productCount = await Product.countDocuments();
    if (productCount === 0) {
      const demoProducts = [
        { name: "Cloud Infrastructure Setup", price: 45000, category: "Services", stock: 50, createdBy: adminId },
        { name: "SaaS Analytics License", price: 12500, category: "Software", stock: 100, createdBy: adminId },
        { name: "Security Audit (Deep Scan)", price: 7500, category: "Services", stock: 10, createdBy: adminId }
      ];
      await Product.insertMany(demoProducts);
      console.log("✅ Demo inventory seeded (3 Items)");
    }

    console.log("\n🚀 Database seeding complete. System ready for evaluation.");
    process.exit();
  } catch (err) {
    console.error("❌ Seeding Error:", err);
    process.exit(1);
  }
};

seedDatabase();