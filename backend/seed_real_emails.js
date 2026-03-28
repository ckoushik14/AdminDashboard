import mongoose from 'mongoose';
import User from './models/User.js';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
dotenv.config();

async function addRealEmails() {
  await mongoose.connect(process.env.MONGO_URI);
  const hash = await bcrypt.hash("Password123", 10);
  
  const realUsers = [
    { name: "Admin User", email: "2210030096@klh.edu.in", password: hash, role: "admin", isVerified: true, mfaEnabled: true },
    { name: "Manager K", email: "2210030096cse@gmail.com", password: hash, role: "manager", isVerified: true, mfaEnabled: true },
    { name: "Manager C", email: "chagarakoushik14@gmail.com", password: hash, role: "manager", isVerified: true, mfaEnabled: true },
    { name: "Standard User", email: "2210030417@klh.edu.in", password: hash, role: "user", isVerified: true, mfaEnabled: true }
  ];

  for (const u of realUsers) {
    await User.findOneAndUpdate({ email: u.email }, u, { upsert: true });
    console.log(`Added/Updated: ${u.email} (Role: ${u.role}, MFA: Enabled)`);
  }

  process.exit();
}
addRealEmails();
