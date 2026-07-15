import mongoose, { Schema, model, models, type InferSchemaType } from "mongoose";

// type "individual" = a loan: paidBy lent `amount` to borrowerId (full amount owed).
// type "combined"   = a shared cost: split equally among everyone in splitWith.
const expenseSchema = new Schema(
  {
    groupId: { type: Schema.Types.ObjectId, ref: "Group", required: true, index: true },
    paidBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true, min: 0 },
    type: { type: String, enum: ["individual", "combined"], required: true },

    // individual only
    borrowerId: { type: Schema.Types.ObjectId, ref: "User" },

    // combined only — who shares the cost (equal split). Includes the payer.
    splitWith: [{ type: Schema.Types.ObjectId, ref: "User" }],

    description: { type: String, trim: true, default: "" },
    category: { type: String, trim: true, default: "" },
    date: { type: Date, required: true, default: Date.now },

    // set once this expense is folded into a settlement
    settlementId: { type: Schema.Types.ObjectId, ref: "Settlement", default: null, index: true },
  },
  { timestamps: true }
);

export type ExpenseDoc = InferSchemaType<typeof expenseSchema> & { _id: mongoose.Types.ObjectId };

export const Expense = models.Expense || model("Expense", expenseSchema);
