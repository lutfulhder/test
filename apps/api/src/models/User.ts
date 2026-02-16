import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  role: "admin" | "manager" | "user";
  status: "active" | "inactive" | "pending";
  department: string;
  trainingScore: number;
  lastActive: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    role: { type: String, enum: ["admin", "manager", "user"], default: "user" },
    status: { type: String, enum: ["active", "inactive", "pending"], default: "pending" },
    department: { type: String, required: true, trim: true },
    trainingScore: { type: Number, default: 0, min: 0, max: 100 },
    lastActive: { type: Date, default: null },
  },
  { timestamps: true }
);

userSchema.index({ email: 1 });
userSchema.index({ status: 1, role: 1 });
userSchema.index({ department: 1 });

export const User = mongoose.model<IUser>("User", userSchema);
