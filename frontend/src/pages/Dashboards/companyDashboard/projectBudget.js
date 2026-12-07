export function budgetSpentPercentage(project) {
  const budget = Number(project.budget);
  const spent = Number(project.spent ?? (budget - Number(project.remainingBudget)));

  if (!Number.isFinite(budget) || budget <= 0 || !Number.isFinite(spent)) return null;
  return Math.round(Math.max(0, spent / budget) * 10_000) / 100;
}
