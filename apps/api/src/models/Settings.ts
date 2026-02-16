import mongoose, { Schema, Document } from "mongoose";

export interface ISettings extends Document {
  orgName: string;
  domain: string;
  plan: "starter" | "business" | "enterprise";
  ssoEnabled: boolean;
  mfaEnabled: boolean;
  autoEnroll: boolean;
  emailNotifications: boolean;
}

const settingsSchema = new Schema<ISettings>(
  {
    orgName: { type: String, required: true },
    domain: { type: String, required: true },
    plan: { type: String, enum: ["starter", "business", "enterprise"], default: "starter" },
    ssoEnabled: { type: Boolean, default: false }, // Change to Boolean
    mfaEnabled: { type: Boolean, default: false }, // Change to Boolean
    autoEnroll: { type: Boolean, default: false }, // Change to Boolean
    emailNotifications: { type: Boolean, default: true }, // Change to Boolean
  },
  { timestamps: true }
);

export const Settings = mongoose.model<ISettings>("Settings", settingsSchema);