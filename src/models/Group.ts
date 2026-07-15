import mongoose, { Schema, model, models, type InferSchemaType } from "mongoose";

// A group is the shared space (e.g. "Flat 3B"). Currently holds 2 members but
// the array supports more so we can add roommates later without a rewrite.
const groupSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    memberIds: [{ type: Schema.Types.ObjectId, ref: "User", required: true }],
  },
  { timestamps: true }
);

export type GroupDoc = InferSchemaType<typeof groupSchema> & { _id: mongoose.Types.ObjectId };

export const Group = models.Group || model("Group", groupSchema);
