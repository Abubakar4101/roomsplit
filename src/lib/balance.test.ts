import { describe, it, expect } from "vitest";
import { computeBalances, settlementForPair, type BalanceExpense } from "./balance";

const ME = "me";
const RM = "roommate";
const members = [ME, RM];

describe("computeBalances", () => {
  it("combined: I pay for a shared meal, roommate owes me half", () => {
    const expenses: BalanceExpense[] = [
      { type: "combined", amount: 1000, paidBy: ME, splitWith: members },
    ];
    const b = computeBalances(expenses, members);
    expect(b[ME]).toBe(500); // I overpaid 500
    expect(b[RM]).toBe(-500); // roommate owes 500
  });

  it("individual: roommate borrows 300 from me → owes full 300", () => {
    const expenses: BalanceExpense[] = [
      { type: "individual", amount: 300, paidBy: ME, borrowerId: RM },
    ];
    const b = computeBalances(expenses, members);
    expect(b[ME]).toBe(300);
    expect(b[RM]).toBe(-300);
  });

  it("mixed: combined + individual net together", () => {
    const expenses: BalanceExpense[] = [
      { type: "combined", amount: 1000, paidBy: ME, splitWith: members }, // me +500
      { type: "combined", amount: 400, paidBy: RM, splitWith: members }, // me -200
      { type: "individual", amount: 300, paidBy: RM, borrowerId: ME }, // me -300
    ];
    const b = computeBalances(expenses, members);
    // me: +500 -200 -300 = 0
    expect(b[ME]).toBe(0);
    expect(b[RM]).toBe(0);
  });

  it("balances always sum to zero", () => {
    const expenses: BalanceExpense[] = [
      { type: "combined", amount: 777, paidBy: ME, splitWith: members },
      { type: "individual", amount: 123, paidBy: RM, borrowerId: ME },
    ];
    const b = computeBalances(expenses, members);
    expect(b[ME] + b[RM]).toBe(0);
  });
});

describe("settlementForPair", () => {
  it("reports who owes whom", () => {
    const b = computeBalances(
      [{ type: "combined", amount: 1000, paidBy: ME, splitWith: members }],
      members
    );
    expect(settlementForPair(b, members)).toEqual({ from: RM, to: ME, amount: 500 });
  });

  it("returns null when square", () => {
    const b = computeBalances([], members);
    expect(settlementForPair(b, members)).toBeNull();
  });
});
