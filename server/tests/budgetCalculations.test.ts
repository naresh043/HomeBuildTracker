import { describe, expect, it } from "vitest";
import { BUDGET_HEALTH, BUDGET_STATUS } from "../src/constants/budget";
import {
  computeBudgetHealth,
  computeBudgetStatus,
  computeUtilizationPercent,
  paiseToRupees,
  rupeesToPaise,
} from "../src/services/budget.service";

describe("Budget calculations", () => {
  it("converts rupees to safe integer paise and back accurately", () => {
    expect(rupeesToPaise(1000)).toBe(100_000);
    expect(rupeesToPaise(1234.56)).toBe(123_456);
    expect(paiseToRupees(123_456)).toBe(1234.56);
    expect(() => rupeesToPaise(0)).toThrow();
    expect(() => rupeesToPaise(-500)).toThrow();
  });

  it("classifies stage budget status at the 80% warning and 100% overrun boundaries", () => {
    expect(computeBudgetStatus(100_000, 0)).toBe(BUDGET_STATUS.NOT_STARTED);
    expect(computeBudgetStatus(100_000, 79_999)).toBe(BUDGET_STATUS.ON_TRACK);
    expect(computeBudgetStatus(100_000, 80_000)).toBe(BUDGET_STATUS.NEAR_LIMIT);
    expect(computeBudgetStatus(100_000, 100_000)).toBe(BUDGET_STATUS.NEAR_LIMIT);
    expect(computeBudgetStatus(100_000, 100_001)).toBe(BUDGET_STATUS.OVER_BUDGET);
  });

  it("computes overall budget health including stage-level warnings and overruns", () => {
    expect(
      computeBudgetHealth({
        totalPlannedPaise: 0,
        totalBudgetedSpentPaise: 0,
        overBudgetCount: 0,
        nearLimitCount: 0,
      }),
    ).toBe(BUDGET_HEALTH.NO_BUDGET);

    expect(
      computeBudgetHealth({
        totalPlannedPaise: 1_000_000,
        totalBudgetedSpentPaise: 500_000,
        overBudgetCount: 0,
        nearLimitCount: 0,
      }),
    ).toBe(BUDGET_HEALTH.ON_TRACK);

    expect(
      computeBudgetHealth({
        totalPlannedPaise: 1_000_000,
        totalBudgetedSpentPaise: 500_000,
        overBudgetCount: 0,
        nearLimitCount: 1,
      }),
    ).toBe(BUDGET_HEALTH.NEAR_LIMIT);

    expect(
      computeBudgetHealth({
        totalPlannedPaise: 1_000_000,
        totalBudgetedSpentPaise: 500_000,
        overBudgetCount: 1,
        nearLimitCount: 0,
      }),
    ).toBe(BUDGET_HEALTH.OVER_BUDGET);
  });

  it("computes utilization percentages safely when planned amount is zero", () => {
    expect(computeUtilizationPercent(50_000, 0)).toBe(0);
    expect(computeUtilizationPercent(80_000, 100_000)).toBe(80);
    expect(computeUtilizationPercent(106_418_750, 100_000_000)).toBe(106.42);
  });
});
