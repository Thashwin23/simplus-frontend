import formatCurrency from "./formatCurrency";

const getDynamicCardContent = (profileData, urlQueryType) => {
  // ===============================
  // DISPLAY-ONLY FORMATTERS (NEW)
  // ===============================

  const formatINRDisplay = (value) => {
    if (!value || isNaN(value)) return value;

    const num = Number(value);

    // ❌ Do NOT format percentage multiplier
    if (num === 100) return value;

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(num);
  };

  const formatFormulaINR = (formula) => {
    if (!formula) return formula;

    return formula
      .split(" ")
      .map((part) => formatINRDisplay(part))
      .join(" ");
  };

  // ===============================
  // GUARDS
  // ===============================

  if (!profileData) {
    return {
      label: "Your Networth",
      value: 0,
      description: "Total Current Assets - Total Current Liabilities",
      formulaValues: formatFormulaINR(
        `${profileData?.totalAssets} - ${profileData?.totalLiabilities}`,
      ),
      type: "currency",
      status: null,
      actionText: null,
    };
  }

  // ===============================
  // HELPERS (UNCHANGED)
  // ===============================

  const val = (key) => Number(profileData[key] || 0);
  const formatDiff = (val) => formatCurrency(Math.abs(val));

  const getRatioStatus = (ratio) => {
    if (ratio < 25) return { label: "Danger zone", color: "#FF3B30" };
    if (ratio >= 25 && ratio <= 35) return { label: "Good", color: "#5856D6" };
    if (ratio > 35 && ratio <= 50)
      return { label: "Excellent", color: "#007AFF" };
    if (ratio > 50) return { label: "Outstanding", color: "#34C759" };
    return null;
  };

  // ===============================
  // SWITCH LOGIC (UNCHANGED)
  // ===============================

  switch (urlQueryType) {
    case "net-worth": {
      const netWorth = val("netWorth");
      const isNwDanger = netWorth <= 0;

      return {
        label: "Your Networth",
        value: netWorth,
        description: "Total Current Assets - Total Current Liabilities",
        formulaValues: formatFormulaINR(
          `${profileData?.totalAssets} - ${profileData?.totalLiabilities}`,
        ),
        type: "currency",
        status: isNwDanger ? { label: "Danger zone", color: "#FF3B30" } : null,
        actionText: isNwDanger
          ? `Either increase your Current Assets AT LEAST by ${formatDiff(
              netWorth,
            )} or decrease your Current Liabilities AT LEAST by ${formatDiff(
              netWorth,
            )} to enter Safe Zone`
          : null,
      };
    }

    case "monthly-cash-flow": {
      const cashFlow = val("monthlyCashFlow");
      const isCfDanger = cashFlow <= 0;

      return {
        label: "Monthly Cash Flow",
        value: cashFlow,
        description:
          "Total Monthly Income - Total Monthly Expenses - Monthly Investment Outflow",
        formulaValues: formatFormulaINR(
          `${profileData?.totalMonthlyIncome} - ${profileData?.totalMonthlyExpenses} - ${profileData?.totalMonthlyInvestment}`,
        ),
        type: "currency",
        status: isCfDanger ? { label: "Danger zone", color: "#FF3B30" } : null,
        actionText: isCfDanger
          ? `Either increase your Monthly Income AT LEAST by ${formatDiff(
              cashFlow,
            )} or decrease your Monthly Expenses AT LEAST by ${formatDiff(
              cashFlow,
            )} amount to be in Safe Zone`
          : null,
      };
    }

    case "monthly-expense-ratio": {
      const expRatio = val("monthlyExpenseRatio");
      const isExpDanger = expRatio > 50;

      return {
        label: "Monthly Expense Ratio",
        value: expRatio,
        description: "Total Monthly Expenses / Total Monthly Net Income * 100",
        formulaValues: formatFormulaINR(
          `${profileData?.totalMonthlyExpenses} / ${profileData?.totalMonthlyIncome} * 100`,
        ),
        type: "ratio",
        status: isExpDanger ? { label: "Danger zone", color: "#FF3B30" } : null,
        actionText: null,
      };
    }

    case "monthly-emi-ratio": {
      const emiRatio = val("monthlyLoansEMIRatio");
      const isEmiDanger = emiRatio > 25;

      return {
        label: "Monthly Loans EMI Ratio",
        value: emiRatio,
        description: "Total Loans Monthly EMI / Total Monthly Net Income * 100",
        formulaValues: formatFormulaINR(
          `${profileData?.totalMonthlyEMI} / ${profileData?.totalMonthlyIncome} * 100`,
        ),
        type: "ratio",
        status: isEmiDanger ? { label: "Danger zone", color: "#FF3B30" } : null,
        actionText: null,
      };
    }

    case "monthly-savings-ratio": {
      const savRatio = val("monthlySavingsRatio");
      const savStatus = getRatioStatus(savRatio);

      return {
        label: "Monthly Savings Ratio",
        value: savRatio,
        description: "Total Monthly Savings / Total Monthly Net Income * 100",
        formulaValues: formatFormulaINR(
          `${profileData?.totalMonthlySavings} / ${profileData?.totalMonthlyIncome} * 100`,
        ),
        type: "ratio",
        status: savStatus,
        actionText: null,
      };
    }

    case "monthly-investment-ratio": {
      const invRatio = val("monthlyInvestmentRatio");
      const invStatus = getRatioStatus(invRatio);

      return {
        label: "Monthly Investment Ratio",
        value: invRatio,
        description:
          "Total Monthly Investments / Total Monthly Net Income * 100",
        formulaValues: formatFormulaINR(
          `${profileData?.totalMonthlyInvestment} / ${profileData?.totalMonthlyIncome} * 100`,
        ),
        type: "ratio",
        status: invStatus,
        actionText: null,
      };
    }

    default: {
      const defNetWorth = val("netWorth");
      const defIsDanger = defNetWorth <= 0;

      return {
        label: "Your Networth",
        value: defNetWorth,
        description: "Total Current Assets - Total Current Liabilities",
        formulaValues: formatFormulaINR(
          `${profileData?.totalAssets} - ${profileData?.totalLiabilities}`,
        ),
        type: "currency",
        status: defIsDanger ? { label: "Danger zone", color: "#FF3B30" } : null,
        actionText: null,
      };
    }
  }
};

export { getDynamicCardContent };
