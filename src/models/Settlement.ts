import mongoose, { Schema, model, models, type InferSchemaType } from "mongoose";

// A record of "fromUser paid toUser `amount`" to zero out a period's balance.
const settlementSchema = new Schema(
  {
    groupId: { type: Schema.Types.ObjectId, ref: "Group", required: true, index: true },
    fromUser: { type: Schema.Types.ObjectId, ref: "User", required: true },
    toUser: { type: Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true, min: 0 },
    settledAt: { type: Date, required: true, default: Date.now },
  },
  { timestamps: true }
);

export type SettlementDoc = InferSchemaType<typeof settlementSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Settlement = models.Settlement || model("Settlement", settlementSchema);
