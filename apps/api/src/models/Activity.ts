import mongoose, { Schema } from "mongoose";

const ActivitySchema = new Schema(
  {
    type: { type: String, required: true },
    message: { type: String, required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    meta: { type: Schema.Types.Mixed }
  },
  { timestamps: true }
);

export const Activity = mongoose.model("Activity", ActivitySchema);