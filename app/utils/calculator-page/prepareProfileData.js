export const prepareProfileData = (profileData) => {
  if (!profileData || !profileData._doc.finProfileValues) return profileData;

  const values = profileData._doc.finProfileValues;

  // 1. Total Monthly Investment
  const totalMonthlyInvestment = values
    .filter((item) => item.type === "monthly investment")
    .reduce((sum, item) => sum + Number(item.value || 0), 0);

  // 2. Total Monthly EMI (ANY item marked as EMI, not only Loans)
  const totalMonthlyEMI = values
    .filter((item) => item.type === "monthly expense" && item.isEMI)
    .reduce((sum, item) => sum + Number(item.value || 0), 0);

  // 3. Total Monthly Savings = income – expenses
  const totalMonthlySavings =
    Number(profileData.totalMonthlyIncome || 0) -
    Number(profileData.totalMonthlyExpenses || 0);

  return {
    ...profileData,
    totalMonthlyInvestment,
    totalMonthlySavings,
    totalMonthlyEMI,
  };
};
