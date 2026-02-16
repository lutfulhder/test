import mongoose from "mongoose";
import dotenv from "dotenv";
import { User } from "../models/User";
import { Activity } from "../models/Activity";
import { Settings } from "../models/Settings";
dotenv.config();

const USERS = [
  { name: "Sarah Chen", email: "sarah@acme.com", role: "admin", status: "active", department: "Engineering", trainingScore: 94, lastActive: new Date() },
  { name: "Marcus Johnson", email: "marcus@acme.com", role: "user", status: "active", department: "Sales", trainingScore: 87, lastActive: new Date(Date.now() - 3600000) },
  { name: "Aiko Tanaka", email: "aiko@acme.com", role: "manager", status: "active", department: "Marketing", trainingScore: 91, lastActive: new Date(Date.now() - 10800000) },
  { name: "David Kim", email: "david@acme.com", role: "user", status: "inactive", department: "Finance", trainingScore: 62, lastActive: new Date(Date.now() - 172800000) },
  { name: "Elena Popov", email: "elena@acme.com", role: "user", status: "active", department: "Engineering", trainingScore: 78, lastActive: new Date(Date.now() - 300000) },
  { name: "James Wright", email: "james@acme.com", role: "admin", status: "active", department: "Security", trainingScore: 96, lastActive: new Date(Date.now() - 900000) },
  { name: "Priya Sharma", email: "priya@acme.com", role: "user", status: "pending", department: "HR", trainingScore: 0, lastActive: null },
  { name: "Tom Baker", email: "tom@acme.com", role: "user", status: "active", department: "Operations", trainingScore: 71, lastActive: new Date(Date.now() - 1800000) },
  { name: "Lisa Park", email: "lisa@acme.com", role: "manager", status: "active", department: "Engineering", trainingScore: 89, lastActive: new Date(Date.now() - 7200000) },
  { name: "Carlos Rivera", email: "carlos@acme.com", role: "user", status: "active", department: "Sales", trainingScore: 83, lastActive: new Date(Date.now() - 5400000) },
] as const;

async function seed() {
  const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/admin-panel";
  await mongoose.connect(uri);
  console.log("Connected to MongoDB");

  // Clear existing data
  await Promise.all([User.deleteMany({}), Activity.deleteMany({}), Settings.deleteMany({})]);
  console.log("Cleared existing data");

  // Create users
  const users = await User.insertMany(USERS);
  console.log(`Created ${users.length} users`);

  // Create activity log
  await Activity.insertMany([
    { type: "user_added", message: "Priya Sharma was invited to the platform", userId: users[6]._id },
    { type: "campaign_sent", message: "Q1 Phishing Campaign deployed to 10 users" },
    { type: "settings_changed", message: "SSO configuration updated" },
    { type: "report_generated", message: "Monthly compliance report exported" },
    { type: "user_added", message: "Tom Baker was added to the platform", userId: users[7]._id },
  ]);
  console.log("Created activity log");

  // Create settings
  await Settings.create({
    orgName: "Acme Corp",
    domain: "acme.com",
    plan: "enterprise",
    ssoEnabled: true,
    mfaEnabled: true,
    autoEnroll: false,
    emailNotifications: true,
  });
  console.log("Created settings");

  await mongoose.disconnect();
  console.log("Done — database seeded successfully.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
