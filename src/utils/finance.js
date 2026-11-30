export function roundCurrency(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

export function formatCurrency(amount) {
  const safe = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

export function calculateSummary(transactions = [], monthlyBudget = 0) {
  let totalIncome = 0;
  let totalExpenses = 0;
  const categoryTotals = new Map();

  for (const tx of transactions) {
    const amt = roundCurrency(tx.amount);
    if (tx.type === 'income') {
      totalIncome = roundCurrency(totalIncome + amt);
    } else if (tx.type === 'expense') {
      totalExpenses = roundCurrency(totalExpenses + amt);
      const cat = tx.category || 'Other';
      categoryTotals.set(cat, roundCurrency((categoryTotals.get(cat) || 0) + amt));
    }
  }

  const netBalance = roundCurrency(totalIncome - totalExpenses);
  const safeBudget = roundCurrency(monthlyBudget);
  const remainingBudget = roundCurrency(safeBudget - totalExpenses);

  const budgetPercentage =
    safeBudget > 0 ? roundCurrency((totalExpenses / safeBudget) * 100) : 0;

  let budgetStatus = 'not_set';
  if (safeBudget > 0) {
    if (budgetPercentage >= 100) budgetStatus = 'exceeded';
    else if (budgetPercentage >= 80) budgetStatus = 'warning';
    else budgetStatus = 'safe';
  }

  const categoryBreakdown = Array.from(categoryTotals.entries())
    .map(([category, amount]) => ({
      category,
      amount,
      percentage:
        totalExpenses > 0 ? roundCurrency((amount / totalExpenses) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  return {
    totalIncome,
    totalExpenses,
    netBalance,
    remainingBudget,
    budgetPercentage,
    budgetStatus,
    categoryBreakdown,
  };
}
